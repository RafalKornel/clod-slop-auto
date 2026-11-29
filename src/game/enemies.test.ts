import { describe, expect, it } from 'vitest'
import { EMPTY_SWARM_BAG, Troll, distance, type ClodId, type GameState, type GameStateData, type Vec2 } from '../core'
import { makeClod, makeInput, makeState, withoutCriticals } from './testing'
import { createEnemyRule, damageEnemy, removeEnemy } from './enemies'
import { spreadBy } from './randomness'
import { chainRules } from './step-result'
import { createTrollSpawnRule } from './troll-spawner'
import { DEFAULT_GAME_TUNING } from './tuning'

// Spawn, then pursuit: the same order `game-system` runs them in.
const rule = chainRules([
  createTrollSpawnRule(DEFAULT_GAME_TUNING),
  createEnemyRule(DEFAULT_GAME_TUNING),
])
// The office-level-1 spawn entry: the spawn tests below use the first entry.
const spawn = DEFAULT_GAME_TUNING.troll.byOfficeLevel[0]

// Clod 1's seat is (100, 100). A troll 20 below it is already at its spam spot.
const SPOT = { x: 100, y: 120 }
const SEAT = { x: 100, y: 100 }

function walkingTroll(position = SPOT, id: Troll['id'] = 'enemy-7'): Troll {
  return new Troll({
    id,
    variant: 'eta-guy', level: 1,
    position,
    radius: 10,
    health: 3,
    maxHealth: 3,    push: { kind: 'none' },
    activity: { kind: 'walking', target: SEAT, clodId: 'clod-1' },
  })
}

function spammingTroll(clodId: ClodId): Troll {
  return new Troll({
    id: 'enemy-7',
    variant: 'eta-guy', level: 1,
    position: SPOT,
    radius: 10,
    health: 3,
    maxHealth: 3,    push: { kind: 'none' },
    activity: { kind: 'spamming', clodId, secondsUntilHit: 0 },
  })
}

describe('troll schedule', () => {
  it('counts down without spawning before it reaches zero', () => {
    const state = makeState({ trollSchedule: { secondsUntilNext: 5, swarm: EMPTY_SWARM_BAG } })
    const result = rule(state, makeInput({ stepSeconds: 1 }))
    expect(result.state.trollSchedule.secondsUntilNext).toBe(4)
    expect(result.state.enemies).toHaveLength(0)
  })

  it('spawns a troll at the entrance walking to the spot beside its Clod', () => {
    const state = makeState({ trollSchedule: { secondsUntilNext: 0.5, swarm: EMPTY_SWARM_BAG } })
    const result = rule(state, makeInput({ stepSeconds: 1, random: () => 0 }))
    const [troll] = result.state.enemies
    expect(troll?.id).toBe('enemy-2')
    expect(troll?.position).toEqual(state.office.entrances[0].at)
    expect(troll?.activity.kind).toBe('walking')
    if (troll?.activity.kind !== 'walking') return
    // Spam spot: 20 from the seat, on the entrance side (towards (200, 290)).
    expect(troll.activity.clodId).toBe('clod-1')
    expect(troll.activity.target.x).toBeCloseTo(109.31, 2)
    expect(troll.activity.target.y).toBeCloseTo(117.7, 2)
    expect(result.state.nextEntityNumber).toBe(3)
    expect(result.state.trollSchedule.secondsUntilNext).toBe(spawn.baseDelaySeconds)
  })

  it('picks the level from the second random draw and the variant from the fourth', () => {
    const state = makeState({ trollSchedule: { secondsUntilNext: 0, swarm: EMPTY_SWARM_BAG } })
    const draws = [0.5, 0, 0, 0.99]
    let next = 0
    const random = () => draws[next++] ?? 0
    const result = rule(state, makeInput({ random }))
    expect(next).toBe(4)
    const spawned = result.state.enemies[0]
    expect(spawned instanceof Troll && spawned.variant).toBe('fake-download-guy')
  })

  it('draws the next delay using the random source', () => {
    const state = makeState({ trollSchedule: { secondsUntilNext: 0, swarm: EMPTY_SWARM_BAG } })
    const result = rule(state, makeInput({ random: () => 0.5 }))
    const middle = spawn.baseDelaySeconds + spawn.randomDelaySeconds / 2
    expect(result.state.trollSchedule.secondsUntilNext).toBeCloseTo(middle)
  })

  it('does not spawn without Clods, but resets the timer', () => {
    const state = makeState({ clods: [], trollSchedule: { secondsUntilNext: 0, swarm: EMPTY_SWARM_BAG } })
    const result = rule(state, makeInput())
    expect(result.state.enemies).toHaveLength(0)
    expect(result.state.trollSchedule.secondsUntilNext).toBeGreaterThan(0)
  })

  it('respects the cap on simultaneous enemies', () => {
    const state = makeState({
      clods: [makeClod(), makeClod({ id: 'clod-2', deskId: 'desk-2' })],
      enemies: [walkingTroll({ x: 0, y: 0 }, 'enemy-8'), walkingTroll({ x: 0, y: 0 }, 'enemy-9')],
      trollSchedule: { secondsUntilNext: 0, swarm: EMPTY_SWARM_BAG },
    })
    const capped = {
      ...DEFAULT_GAME_TUNING,
      troll: { ...DEFAULT_GAME_TUNING.troll, byOfficeLevel: [{ ...spawn, maxSimultaneous: 2 }] as const },
    }
    const result = createTrollSpawnRule(capped)(state, makeInput())
    expect(result.state.enemies).toHaveLength(2)
  })

  it('does not send a second troll to a Clod that is already claimed', () => {
    const state = makeState({
      enemies: [walkingTroll({ x: 0, y: 0 })],
      trollSchedule: { secondsUntilNext: 0, swarm: EMPTY_SWARM_BAG },
    })
    const result = rule(state, makeInput())
    expect(result.state.enemies).toHaveLength(1)
  })
})

describe('troll arrival', () => {
  it('switches to spamming, hits the Clod at once and emits enemy-arrived', () => {
    const state = makeState({ enemies: [walkingTroll()] })
    const result = rule(state, makeInput())
    expect(result.state.enemies[0]?.activity).toEqual({ kind: 'spamming', clodId: 'clod-1', secondsUntilHit: DEFAULT_GAME_TUNING.enemies.troll[1].hitIntervalSeconds })
    expect(result.state.clods[0]?.motivation).toBeCloseTo(0.9)
    expect(result.events).toHaveLength(2)
    expect(result.events[0]).toEqual({ kind: 'enemy-arrived', enemyId: 'enemy-7', enemyKind: 'troll' })
    expect(result.events[1]).toMatchObject({ kind: 'clod-drained', clodId: 'clod-1', enemyId: 'enemy-7', enemyKind: 'troll' })
  })

  it('reports the motivation a hit actually took, down to 0', () => {
    const state = makeState({
      clods: [makeClod({ motivation: 0.05 })],
      enemies: [walkingTroll()],
    })
    const result = rule(state, makeInput())
    const drained = result.events.find((event) => event.kind === 'clod-drained')
    expect(drained?.kind === 'clod-drained' ? drained.motivationLost : NaN).toBeCloseTo(0.05)
    expect(result.state.clods[0]?.motivation).toBe(0)
  })

  it('keeps walking while still far from the target', () => {
    const state = makeState({ enemies: [walkingTroll({ x: 100, y: 200 })] })
    const result = rule(state, makeInput())
    expect(result.state.enemies[0]?.activity.kind).toBe('walking')
    expect(result.events).toEqual([])
  })

  it('removes a walking troll whose Clod is gone', () => {
    const state = makeState({ clods: [], enemies: [walkingTroll()] })
    const result = rule(state, makeInput())
    expect(result.state.enemies).toHaveLength(0)
    expect(result.events).toEqual([{ kind: 'enemy-removed', enemyId: 'enemy-7', enemyKind: 'troll' }])
  })
})

describe('troll chase', () => {
  it('walks towards its Clod from far away, aiming at the spot beside it', () => {
    const state = makeState({ enemies: [walkingTroll({ x: 100, y: 200 })] })
    const troll = rule(state, makeInput()).state.enemies[0]
    expect(troll?.activity).toEqual({
      kind: 'walking',
      target: { x: 100, y: 120 },
      clodId: 'clod-1',
    })
  })

  it('follows a Clod that has moved (its target is its live position)', () => {
    const moved = makeClod({
      activity: { kind: 'returning', position: { x: 240, y: 90 } },
    })
    const state = makeState({ clods: [moved], enemies: [walkingTroll({ x: 240, y: 200 })] })
    const troll = rule(state, makeInput()).state.enemies[0]
    expect(troll?.activity.kind).toBe('walking')
    if (troll?.activity.kind !== 'walking') return
    expect(troll.activity.target.x).toBeCloseTo(240, 6)
    expect(troll.activity.target.y).toBeCloseTo(110, 6)
  })

  it('does not spam a fleeing Clod, even when the troll is on top of it', () => {
    const fleeing = makeClod({
      activity: { kind: 'fleeing', position: { x: 100, y: 100 }, heading: 0, secondsUntilTurn: 1 },
    })
    const state = makeState({ clods: [fleeing], enemies: [walkingTroll(SPOT)] })
    const result = rule(state, makeInput())
    expect(result.state.enemies[0]?.activity.kind).not.toBe('spamming')
    expect(result.events).toEqual([])
  })

  it('stops following a Clod that starts fleeing and chases the nearest free Clod instead', () => {
    const fleeing = makeClod({
      activity: { kind: 'fleeing', position: { x: 100, y: 100 }, heading: 0, secondsUntilTurn: 1 },
    })
    const free = makeClod({ id: 'clod-2', deskId: 'desk-2' })
    const state = makeState({ clods: [fleeing, free], enemies: [spammingTroll('clod-1')] })
    const troll = rule(state, makeInput()).state.enemies[0]
    expect(troll?.activity.kind).toBe('walking')
    if (troll?.activity.kind !== 'walking') return
    expect(troll.activity.clodId).toBe('clod-2')
  })

  it('roams when every Clod is fleeing', () => {
    const fleeing = makeClod({
      activity: { kind: 'fleeing', position: { x: 100, y: 100 }, heading: 0, secondsUntilTurn: 1 },
    })
    const state = makeState({ clods: [fleeing], enemies: [spammingTroll('clod-1')] })
    const troll = rule(state, makeInput()).state.enemies[0]
    expect(troll?.activity).toEqual({ kind: 'roaming', heading: 0, secondsUntilTurn: 0 })
    expect(troll?.clodId).toBeNull()
  })

  it('takes the nearest free Clod', () => {
    // Desk seats: clod-1 at (100, 100), clod-2 at (200, 100). The roaming troll is closer to clod-2.
    const state = makeState({
      clods: [makeClod(), makeClod({ id: 'clod-2', deskId: 'desk-2' })],
      enemies: [walkingTroll({ x: 190, y: 130 }).startRoaming()],
    })
    const troll = rule(state, makeInput()).state.enemies[0]
    expect(troll?.activity).toMatchObject({ kind: 'walking', clodId: 'clod-2' })
  })

  it('skips a Clod that another troll already claims', () => {
    const state = makeState({
      clods: [makeClod(), makeClod({ id: 'clod-2', deskId: 'desk-2' })],
      enemies: [
        walkingTroll({ x: 190, y: 130 }).startRoaming(),
        walkingTroll({ x: 200, y: 200 }, 'enemy-8').walkTo({ x: 200, y: 120 }, 'clod-2'),
      ],
    })
    const [roamer] = rule(state, makeInput()).state.enemies
    expect(roamer?.activity).toMatchObject({ kind: 'walking', clodId: 'clod-1' })
  })

  it('keeps a roaming troll roaming while no Clod is free, and roams with no Clod at all', () => {
    const fleeing = makeClod({
      activity: { kind: 'fleeing', position: { x: 100, y: 100 }, heading: 0, secondsUntilTurn: 1 },
    })
    const roaming = spammingTroll('clod-1').startRoaming()
    const state = makeState({ clods: [fleeing], enemies: [roaming] })
    const troll = rule(state, makeInput()).state.enemies[0]
    expect(troll?.activity.kind).toBe('roaming')
  })

  it('picks up a free Clod as soon as one is back at work', () => {
    const roaming = walkingTroll({ x: 100, y: 200 }).startRoaming()
    const state = makeState({ clods: [makeClod()], enemies: [roaming] })
    const troll = rule(state, makeInput()).state.enemies[0]
    expect(troll?.activity).toEqual({ kind: 'walking', target: expect.any(Object), clodId: 'clod-1' })
  })

  it('keeps chasing a Clod that is walking back, without spamming it', () => {
    const returning = makeClod({ activity: { kind: 'returning', position: SPOT } })
    const state = makeState({ clods: [returning], enemies: [spammingTroll('clod-1')] })
    const troll = rule(state, makeInput()).state.enemies[0]
    expect(troll?.activity.kind).toBe('walking')
  })

  it('keeps spamming a Clod that is at work, and hits it', () => {
    const state = makeState({ enemies: [spammingTroll('clod-1')] })
    const result = rule(state, makeInput())
    expect(result.state.enemies[0]?.activity.kind).toBe('spamming')
    expect(result.state.clods[0]?.motivation).toBeCloseTo(0.9)
  })
})

describe('troll consistency', () => {
  it('removes a spamming troll whose Clod is gone', () => {
    const state = makeState({ clods: [], enemies: [spammingTroll('clod-1')] })
    const result = rule(state, makeInput())
    expect(result.state.enemies).toHaveLength(0)
    expect(result.events).toEqual([{ kind: 'enemy-removed', enemyId: 'enemy-7', enemyKind: 'troll' }])
  })

  it('does not hit before its timer runs out, then hits once per interval', () => {
    const waiting = makeState({ enemies: [spammingTroll('clod-1').withSecondsUntilHit(1)] })
    const early = rule(waiting, makeInput({ stepSeconds: 0.25 }))
    expect(early.state.clods[0]?.motivation).toBe(1)
    expect(early.state.enemies[0]?.activity).toEqual({ kind: 'spamming', clodId: 'clod-1', secondsUntilHit: 0.75 })
    const due = rule(waiting, makeInput({ stepSeconds: 1 }))
    expect(due.state.clods[0]?.motivation).toBeCloseTo(0.9)
    expect(due.state.enemies[0]?.activity).toEqual({ kind: 'spamming', clodId: 'clod-1', secondsUntilHit: DEFAULT_GAME_TUNING.enemies.troll[1].hitIntervalSeconds })
  })

  it('can take a Clod down to zero motivation, leaving it for the motivation rule to flee', () => {
    const state = makeState({
      clods: [makeClod({ motivation: 0.05 })],
      enemies: [spammingTroll('clod-1')],
    })
    const result = rule(state, makeInput())
    expect(result.state.clods[0]?.motivation).toBe(0)
    expect(result.state.clods[0]?.activity).toEqual({ kind: 'working' })
  })
})

describe('removeEnemy', () => {
  it('removes the troll, leaves its Clod unchanged and emits the event', () => {
    const state: GameState = makeState({ enemies: [spammingTroll('clod-1')] })
    const result = removeEnemy(state, 'enemy-7')
    expect(result.state.enemies).toHaveLength(0)
    expect(result.state.clods[0]?.activity).toEqual({ kind: 'working' })
    expect(result.events).toEqual([{ kind: 'enemy-removed', enemyId: 'enemy-7', enemyKind: 'troll' }])
  })
})

describe('damageEnemy', () => {
  const working = makeClod()

  it('lowers health and emits enemy-hit', () => {
    const state = makeState({ clods: [working], enemies: [spammingTroll('clod-1')] })
    const result = damageEnemy(state, 'enemy-7', 1, false, 25)
    expect(result.state.enemies[0]?.health).toBe(2)
    expect(result.state.clods[0]?.activity.kind).toBe('working')
    expect(result.events).toEqual([{ kind: 'enemy-hit', enemyId: 'enemy-7', enemyKind: 'troll', damage: 1, critical: false }])
  })

  it('defeats the troll at zero health, pays the defeat tokens and leaves its Clod at work', () => {
    const weak = spammingTroll('clod-1').damaged(2)
    const state = makeState({ clods: [working], enemies: [weak], tokens: 3 })
    const result = damageEnemy(state, 'enemy-7', 1, false, 25)
    expect(result.state.enemies).toHaveLength(0)
    expect(result.state.tokens).toBe(28)
    expect(result.state.clods[0]?.activity).toEqual({ kind: 'working' })
    expect(result.events).toEqual([
      { kind: 'enemy-hit', enemyId: 'enemy-7', enemyKind: 'troll', damage: 1, critical: false },
      { kind: 'enemy-defeated', enemyId: 'enemy-7', enemyKind: 'troll', tokensEarned: 25 },
    ])
  })

  it('pays nothing for a hit that does not defeat the troll', () => {
    const state = makeState({ clods: [working], enemies: [spammingTroll('clod-1')], tokens: 3 })
    expect(damageEnemy(state, 'enemy-7', 1, false, 25).state.tokens).toBe(3)
  })

  it('ignores an unknown troll', () => {
    const state = makeState()
    expect(damageEnemy(state, 'enemy-9', 1, false, 25)).toEqual({ state, events: [] })
  })
})

describe('enemy behaviour override', () => {
  /** A troll that stands at a fixed point beside its Clod instead of the usual spot. */
  class StandoffTroll extends Troll {
    override engagePoint(): Vec2 {
      return { x: 40, y: 40 }
    }
  }

  it('walks to the point the subclass engages from', () => {
    const base = walkingTroll({ x: 300, y: 300 }, 'enemy-7')
    const standoff = new StandoffTroll({
      id: 'enemy-7',
      variant: 'eta-guy', level: 1,
      position: base.position,
      radius: base.radius,
      health: base.health,
      maxHealth: base.maxHealth,      push: { kind: 'none' },
      activity: base.activity,
    })
    const result = rule(makeState({ enemies: [standoff] }), makeInput())
    const [next] = result.state.enemies
    expect(next?.activity).toEqual({ kind: 'walking', target: { x: 40, y: 40 }, clodId: 'clod-1' })
  })
})

describe('enemy randomness', () => {
  it('spreads the motivation a hit takes off a Clod by the troll randomness', () => {
    const state = makeState({ clods: [makeClod({ motivation: 0.5 })], enemies: [walkingTroll()] })
    const plainRule = createEnemyRule(withoutCriticals(DEFAULT_GAME_TUNING))
    const lossAt = (roll: number): number => {
      const result = plainRule(state, makeInput({ random: () => roll }))
      const drained = result.events.find((event) => event.kind === 'clod-drained')
      return drained?.kind === 'clod-drained' ? drained.motivationLost : NaN
    }
    const { hitMotivationLoss, randomness } = DEFAULT_GAME_TUNING.enemies.troll[1]
    expect(lossAt(0)).toBeCloseTo(hitMotivationLoss * (1 - randomness.motivationLoss))
    expect(lossAt(0.999999)).toBeGreaterThan(lossAt(0))
  })

  it('a critical drain multiplies the motivation lost, after the spread', () => {
    const state = makeState({ clods: [makeClod({ motivation: 0.5 })], enemies: [walkingTroll()] })
    const result = rule(state, makeInput({ random: () => 0.02 }))
    const drained = result.events.find((event) => event.kind === 'clod-drained')
    const body = DEFAULT_GAME_TUNING.enemies.troll[1]
    const scattered = spreadBy(body.hitMotivationLoss, body.randomness.motivationLoss, () => 0.02)
    expect(drained).toMatchObject({ kind: 'clod-drained', critical: true })
    expect(drained?.kind === 'clod-drained' ? drained.motivationLost : NaN).toBeCloseTo(scattered * DEFAULT_GAME_TUNING.critical.trollDrain.multiplier)
  })

  it('a critical drain is still floored at 0 motivation', () => {
    const state = makeState({ clods: [makeClod({ motivation: 0.05 })], enemies: [walkingTroll()] })
    const result = rule(state, makeInput({ random: () => 0.02 }))
    expect(result.state.clods[0]?.motivation).toBe(0)
    const drained = result.events.find((event) => event.kind === 'clod-drained')
    expect(drained).toMatchObject({ kind: 'clod-drained', critical: true })
    expect(drained?.kind === 'clod-drained' ? drained.motivationLost : NaN).toBeCloseTo(0.05)
  })

  it('a drain that is not critical says so', () => {
    const state = makeState({ clods: [makeClod({ motivation: 0.5 })], enemies: [walkingTroll()] })
    const result = rule(state, makeInput({ random: () => 0.5 }))
    expect(result.events.find((event) => event.kind === 'clod-drained')).toMatchObject({ critical: false })
  })

  it('takes the same 10 points off every tier, so a bigger bar loses a smaller share', () => {
    const lossOn = (tier: 'free' | 'ultra'): number => {
      const state = makeState({ clods: [makeClod({ motivation: 0.5, tier })], enemies: [walkingTroll()] })
      const result = rule(state, makeInput({ random: () => 0.5 }))
      const drained = result.events.find((event) => event.kind === 'clod-drained')
      return drained?.kind === 'clod-drained' ? drained.motivationLost : NaN
    }
    expect(lossOn('free')).toBeCloseTo(0.1)
    expect(lossOn('ultra')).toBeCloseTo(0.05)
  })
})

describe('troll spawns by office level', () => {
  // A roaming troll claims no Clod, so the Clod stays free for the spawn and the troll stays in the office.
  function idleTroll(id: Troll['id']): Troll {
    return new Troll({
      id,
      variant: 'eta-guy',
      level: 1,
      position: { x: 0, y: 0 },
      radius: 10,
      health: 3,
      maxHealth: 3,      push: { kind: 'none' },
      activity: { kind: 'roaming', heading: 0, secondsUntilTurn: 1 },
    })
  }

  function atOfficeLevel(level: number, overrides: Partial<GameStateData>): GameState {
    const state = makeState(overrides)
    const office = state.office.withLevel(level, state.office, [], [])
    return state.withOffice(office)
  }

  it('uses the spawn entry for the office level: its cap and its delay', () => {
    const twoIdle = [idleTroll('enemy-8'), idleTroll('enemy-9')]
    // Office level 3 allows 3 trolls at once, so two in the office still get a spawn.
    const level3 = atOfficeLevel(3, { enemies: twoIdle, trollSchedule: { secondsUntilNext: 0, swarm: EMPTY_SWARM_BAG } })
    const spawnedAt3 = rule(level3, makeInput({ random: () => 0.5 }))
    expect(spawnedAt3.state.enemies).toHaveLength(3)
    // 6.25 seconds plus half of up to 4.17 more.
    expect(spawnedAt3.state.trollSchedule.secondsUntilNext).toBeCloseTo(8.335)
    // Office level 1 allows 2, so the same two trolls stop the spawn.
    const level1 = atOfficeLevel(1, { enemies: twoIdle, trollSchedule: { secondsUntilNext: 0, swarm: EMPTY_SWARM_BAG } })
    expect(rule(level1, makeInput()).state.enemies).toHaveLength(2)
  })

  it('uses the last entry for a level above the list', () => {
    const fiveIdle = [8, 9, 10, 11, 12].map((n) => idleTroll(`enemy-${n}`))
    // Office level 9 uses the level-6 entry: 8 at once, 2.34 seconds at the least.
    const state = atOfficeLevel(9, { enemies: fiveIdle, trollSchedule: { secondsUntilNext: 0, swarm: EMPTY_SWARM_BAG } })
    const result = rule(state, makeInput({ random: () => 0 }))
    expect(result.state.enemies).toHaveLength(6)
    expect(result.state.trollSchedule.secondsUntilNext).toBeCloseTo(2.34)
  })

  it('gives a spawned troll the body values of its level', () => {
    // Office level 3 weights the levels 1:2:1, so a level roll of 0.99 picks level 3.
    const state = atOfficeLevel(3, { trollSchedule: { secondsUntilNext: 0, swarm: EMPTY_SWARM_BAG } })
    const result = rule(state, makeInput({ random: () => 0.99 }))
    const [spawned] = result.state.enemies
    const body = DEFAULT_GAME_TUNING.enemies.troll[3]
    expect(spawned instanceof Troll && spawned.level).toBe(3)
    expect(spawned?.radius).toBe(body.radius)
    expect(spawned?.maxHealth).toBe(body.maxHealth)
    expect(spawned?.health).toBe(body.maxHealth)
    if (spawned?.activity.kind !== 'walking') throw new Error('expected a walking troll')
    // Its walk ends spamDistance from the seat (100, 100) of Clod 1.
    expect(distance(spawned.activity.target, SEAT)).toBeCloseTo(body.spamDistance)
  })

  it('spawns level 1 at office level 1, whatever the level roll', () => {
    const state = atOfficeLevel(1, { trollSchedule: { secondsUntilNext: 0, swarm: EMPTY_SWARM_BAG } })
    const [spawned] = rule(state, makeInput({ random: () => 0.99 })).state.enemies
    expect(spawned instanceof Troll && spawned.level).toBe(1)
  })
})

describe('troll level drain', () => {
  it('drains the Clod by the hit of the troll level, with the level 3 hit at 20 points', () => {
    const body = DEFAULT_GAME_TUNING.enemies.troll[3]
    const level3 = new Troll({
      id: 'enemy-7',
      variant: 'eta-guy',
      level: 3,
      // Already at its spam spot (26 below the seat), so it arrives and hits at once.
      position: { x: SEAT.x, y: SEAT.y + body.spamDistance },
      radius: body.radius,
      health: body.maxHealth,
      maxHealth: body.maxHealth,      push: { kind: 'none' },
      activity: { kind: 'walking', target: SEAT, clodId: 'clod-1' },
    })
    const state = makeState({ clods: [makeClod({ motivation: 0.5 })], enemies: [level3] })
    const result = rule(state, makeInput({ random: () => 0.5 }))
    const drained = result.events.find((event) => event.kind === 'clod-drained')
    expect(drained?.kind === 'clod-drained' ? drained.motivationLost : NaN).toBeCloseTo(0.2)
  })
})
