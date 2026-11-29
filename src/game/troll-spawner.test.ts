import { describe, expect, it } from 'vitest'
import { EMPTY_SWARM_BAG, Office, Troll } from '../core'
import type { Entrance, Entrances, GameState, GameStateData, RandomSource } from '../core'
import { makeClod, makeInput, makeState } from './testing'
import { spawnForOfficeLevel, createTrollSpawnRule } from './troll-spawner'
import { DEFAULT_GAME_TUNING } from './tuning'
import type { GameTuning, TrollSpawn, TrollWave } from './tuning'

const { byOfficeLevel } = DEFAULT_GAME_TUNING.troll
// The office-level-1 entry: its level weights only ever pick level 1 (radius 10).
const LEVEL_ONE = byOfficeLevel[0]
const SWARM: TrollWave = { kind: 'swarm', counts: { 1: 5, 2: 2, 3: 0, 4: 1 } }

/** Default tuning with one spawn entry (cap 10, unless overridden). */
function tuningWith(spawn: Partial<TrollSpawn>): GameTuning {
  return {
    ...DEFAULT_GAME_TUNING,
    troll: { byOfficeLevel: [{ ...LEVEL_ONE, maxSimultaneous: 10, ...spawn }] },
  }
}

/** The default state's desks 1 and 2 (seats at (100, 100) and (200, 100)) with their Clods. */
function twoClods() {
  return [makeClod(), makeClod({ id: 'clod-2', deskId: 'desk-2' })]
}

function trollWith(id: Troll['id'], activity: Troll['activity']): Troll {
  return new Troll({
    id,
    variant: 'eta-guy',
    level: 1,
    position: { x: 0, y: 0 },
    radius: 10,
    health: 100,
    maxHealth: 100,
    push: { kind: 'none' },
    activity,
  })
}

const ROAMING = { kind: 'roaming', heading: 0, secondsUntilTurn: 0 } as const

function due(overrides: Partial<GameStateData> = {}): GameState {
  return makeState({
    trollSchedule: { secondsUntilNext: 0, swarm: EMPTY_SWARM_BAG },
    ...overrides,
  })
}

/** A repeatable stand-in for `Math.random`. */
function seeded(seed: number): RandomSource {
  let value = seed
  return () => {
    value = (value * 48271) % 2147483647
    return value / 2147483647
  }
}

function levelsOf(state: GameState): number[] {
  return state.enemies.flatMap((enemy) => (enemy instanceof Troll ? [enemy.level] : []))
}

/** `state` with the troll spots `trollEntrances`. */
function withSpots(state: GameState, trollEntrances: Entrances): GameState {
  return state.withOffice(new Office({ ...state.office, house: state.office.house, trollEntrances }))
}

/** Runs the timer down `count` times, one due troll each. */
function spawnTimes(state: GameState, tuning: GameTuning, count: number, random: RandomSource): GameState {
  const rule = createTrollSpawnRule(tuning)
  let next = state
  for (let spawn = 0; spawn < count; spawn += 1) {
    const stepSeconds = next.trollSchedule.secondsUntilNext
    next = rule(next, makeInput({ stepSeconds, random })).state
  }
  return next
}

describe('one troll at a time', () => {
  it('sends a single troll when the timer fires, however long the step was', () => {
    const rule = createTrollSpawnRule(tuningWith({ wave: SWARM }))
    const result = rule(due({ clods: twoClods() }), makeInput({ stepSeconds: 100 }))
    expect(result.state.enemies).toHaveLength(1)
  })

  it('waits the base delay plus a random extra before the next one', () => {
    const rule = createTrollSpawnRule(tuningWith({ baseDelaySeconds: 3, randomDelaySeconds: 2 }))
    const waitFor = (roll: number) =>
      rule(due(), makeInput({ random: () => roll })).state.trollSchedule.secondsUntilNext
    expect(waitFor(0)).toBe(3)
    expect(waitFor(0.5)).toBe(4)
  })

  it('does nothing before the wait is over', () => {
    const rule = createTrollSpawnRule(DEFAULT_GAME_TUNING)
    const state = makeState({ trollSchedule: { secondsUntilNext: 5, swarm: EMPTY_SWARM_BAG } })
    const result = rule(state, makeInput({ stepSeconds: 1 }))
    expect(result.state.enemies).toHaveLength(0)
    expect(result.state.trollSchedule.secondsUntilNext).toBe(4)
  })

  it('keeps the trolls per second of the group table at every office level', () => {
    // Seconds between groups divided by the average group size.
    const averages = [14.375, 11.5 / 1.25, 12.5 / 1.5, 13.5 / 2, 30 / 8, 25 / 8]
    for (const [index, average] of averages.entries()) {
      const spawn = byOfficeLevel[index]
      if (spawn === undefined) throw new Error('no spawn entry')
      expect(spawn.baseDelaySeconds + spawn.randomDelaySeconds / 2).toBeCloseTo(average, 1)
      expect(spawn.randomDelaySeconds / 2 / average).toBeCloseTo(0.25, 2)
    }
  })

  it('spreads the waits evenly between the base delay and the base plus the extra', () => {
    const random = seeded(7)
    const rule = createTrollSpawnRule(tuningWith({ baseDelaySeconds: 3, randomDelaySeconds: 2 }))
    let total = 0
    for (let spawn = 0; spawn < 2000; spawn += 1) {
      total += rule(due(), makeInput({ random })).state.trollSchedule.secondsUntilNext
    }
    expect(total / 2000).toBeCloseTo(4, 1)
  })

  it('skips the troll that is due while the office is full', () => {
    const state = due({
      clods: twoClods(),
      enemies: [trollWith('enemy-5', ROAMING)],
    })
    const rule = createTrollSpawnRule(tuningWith({ maxSimultaneous: 1 }))
    const result = rule(state, makeInput())
    expect(result.state.enemies).toHaveLength(1)
    expect(result.state.nextEntityNumber).toBe(state.nextEntityNumber)
    expect(result.state.trollSchedule.secondsUntilNext).toBeGreaterThan(0)
  })
})

describe('Clod choice', () => {
  it('walks to an unclaimed Clod, never a claimed one', () => {
    const state = due({
      clods: twoClods(),
      enemies: [trollWith('enemy-5', { kind: 'walking', target: { x: 0, y: 0 }, clodId: 'clod-1' })],
    })
    const rule = createTrollSpawnRule(tuningWith({}))
    const result = rule(state, makeInput({ random: () => 0 }))
    expect(result.state.enemies[1]?.clodId).toBe('clod-2')
  })

  it('sends no troll of a random wave without an unclaimed Clod', () => {
    const rule = createTrollSpawnRule(tuningWith({}))
    expect(rule(due({ clods: [] }), makeInput()).state.enemies).toHaveLength(0)
  })

  it('sends a swarm troll roaming without an unclaimed Clod', () => {
    const rule = createTrollSpawnRule(tuningWith({ wave: SWARM }))
    const [troll] = rule(due({ clods: [] }), makeInput()).state.enemies
    expect(troll?.activity.kind).toBe('roaming')
  })
})

describe('swarm mix', () => {
  it('sends the same mix over every 8 trolls', () => {
    const tuning = tuningWith({ wave: SWARM, maxSimultaneous: 100 })
    const levels = levelsOf(spawnTimes(due(), tuning, 24, seeded(3)))
    for (const start of [0, 8, 16]) {
      expect(levels.slice(start, start + 8).sort()).toEqual([1, 1, 1, 1, 1, 2, 2, 4])
    }
  })

  it('orders each mix at random', () => {
    const tuning = tuningWith({ wave: SWARM, maxSimultaneous: 100 })
    const first = levelsOf(spawnTimes(due(), tuning, 8, () => 0))
    const last = levelsOf(spawnTimes(due(), tuning, 8, () => 0.999))
    expect(first).toEqual([1, 1, 1, 1, 1, 2, 2, 4])
    expect(last).toEqual([4, 2, 2, 1, 1, 1, 1, 1])
  })

  it('starts a new mix when the office level changes', () => {
    const state = due({
      trollSchedule: { secondsUntilNext: 0, swarm: { officeLevel: 5, remaining: [2] } },
    })
    const rule = createTrollSpawnRule(tuningWith({ wave: SWARM }))
    const result = rule(state, makeInput({ random: () => 0.999 }))
    expect(levelsOf(result.state)).toEqual([4])
    expect(result.state.trollSchedule.swarm.officeLevel).toBe(state.office.level)
  })

  it('keeps the troll in the mix when it is skipped', () => {
    const rule = createTrollSpawnRule(tuningWith({ wave: SWARM, maxSimultaneous: 0 }))
    expect(rule(due(), makeInput()).state.trollSchedule.swarm).toEqual(EMPTY_SWARM_BAG)
  })
})

describe('spawn spots', () => {
  const floor = { x: 0, y: 0, width: 400, height: 300 }
  const porch: Entrance = { at: { x: 200, y: 290 }, area: floor }
  const corner: Entrance = { at: { x: 20, y: 40 }, area: floor }
  const boat: Entrance = { at: { x: 250, y: -32 }, area: { x: 200, y: -60, width: 100, height: 56 } }

  it('picks any of the troll spots evenly, one per troll', () => {
    const rule = createTrollSpawnRule(tuningWith({}))
    const state = withSpots(due(), [porch, corner, boat])
    const at = (roll: number) =>
      rule(state, makeInput({ random: () => roll })).state.enemies[0]?.position
    expect(at(0.1)).toEqual(porch.at)
    expect(at(0.5)).toEqual(corner.at)
    expect(at(0.9)).toEqual(boat.at)
  })

  it('ignores the entrances of the other visitors', () => {
    const rule = createTrollSpawnRule(tuningWith({}))
    const [troll] = rule(withSpots(due(), [corner]), makeInput()).state.enemies
    expect(troll?.position).toEqual(corner.at)
  })

  it('leaves a troll on the boat off the floor', () => {
    const rule = createTrollSpawnRule(tuningWith({}))
    const state = withSpots(due(), [boat])
    const [troll] = rule(state, makeInput()).state.enemies
    expect(troll?.position).toEqual(boat.at)
    expect(state.office.isOverboard(boat.at, 10)).toBe(true)
  })
})

describe('ids', () => {
  it('gives the troll its own id and advances the entity counter', () => {
    const rule = createTrollSpawnRule(tuningWith({}))
    const result = rule(due(), makeInput())
    expect(result.state.enemies.map((enemy) => enemy.id)).toEqual(['enemy-2'])
    expect(result.state.nextEntityNumber).toBe(3)
  })
})

describe('spawnForOfficeLevel', () => {
  it('picks the entry of each office level, with the last entry for levels above the list', () => {
    const maxima = [1, 2, 3, 4, 5, 6, 9].map((level) => spawnForOfficeLevel(byOfficeLevel, level).maxSimultaneous)
    expect(maxima).toEqual([2, 2, 3, 5, 8, 8, 8])
    expect(spawnForOfficeLevel(byOfficeLevel, 9)).toBe(spawnForOfficeLevel(byOfficeLevel, 6))
  })
})
