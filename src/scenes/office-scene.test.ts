import { describe, expect, it } from 'vitest'
import {
  EMPTY_SWARM_BAG,
  GameState,
  PortProgress,
  Player,
  circleOverlapsRect,
  distance,
} from '../core'
import type { Desk, GameEvent, System, Vec2 } from '../core'
import { DEFAULT_GAME_TUNING, whipStats } from '../game'
import { withoutTickEvents } from '../game/testing'
import { chainSystems } from './chain-systems'
import { createOfficeState } from './office-layout'
import { createOfficeScene } from './office-scene'

const baseInput = { actions: [], stepSeconds: 1 / 60, random: () => 0.5 } as const

/**
 * Where the player stands to use a desk: just below its seated Clod, outside the Clod's hit box
 * (20 around the seat), so a whip sweeps onto it rather than starting inside it.
 */
function belowClod(desk: Desk): Vec2 {
  return { x: desk.seat.x, y: desk.seat.y + 30 }
}

describe('createOfficeState', () => {
  const state = createOfficeState()

  it('starts with one desk with a Clod, no desk spots and no tokens', () => {
    expect(state.office.desks).toHaveLength(1)
    expect(state.office.deskSpots).toEqual([])
    expect(state.clods).toHaveLength(1)
    expect(state.tokens).toBe(0)
  })

  it('starts with the documented prices and locked upgrades', () => {
    expect(state.shop.clodPrice).toBe(30_000)
    expect(state.shop.tierUpgradePrices).toEqual({ free: 3_000, pro: 1_800_000, max: 54_000_000, ultra: 1_800_000_000, mythical: 54_000_000_000 })
    expect(state.shop.officeUpgrade).toEqual({ kind: 'locked' })
    expect(state.shop.whipUpgrade).toEqual({ kind: 'locked', stage: 'it-boots' })
  })

  it('keeps desks, spots, the TV, Jayson and the drum kit apart and inside the office', () => {
    const rects = [
      ...state.office.desks.map((desk) => desk.bounds),
      ...state.office.deskSpots.map((spot) => spot.bounds),
      state.office.tv.bounds,
      state.office.jayson.bounds,
      state.office.drumKit.bounds,
    ]
    const { bounds } = state.office
    for (const [index, rect] of rects.entries()) {
      expect(rect.x).toBeGreaterThanOrEqual(bounds.x)
      expect(rect.y).toBeGreaterThanOrEqual(bounds.y)
      expect(rect.x + rect.width).toBeLessThanOrEqual(bounds.x + bounds.width)
      expect(rect.y + rect.height).toBeLessThanOrEqual(bounds.y + bounds.height)
      for (const other of rects.slice(index + 1)) {
        const apart =
          rect.x + rect.width <= other.x ||
          other.x + other.width <= rect.x ||
          rect.y + rect.height <= other.y ||
          other.y + other.height <= rect.y
        expect(apart).toBe(true)
      }
    }
  })

  it('seats the Clod at an existing desk', () => {
    const [clod] = state.clods
    expect(state.office.desks.some((desk) => desk.id === clod?.deskId)).toBe(true)
  })

  it('spawns the player inside the office, clear of every desk', () => {
    const { position, radius } = state.player
    const { bounds } = state.office
    expect(position.x - radius).toBeGreaterThan(bounds.x)
    expect(position.x + radius).toBeLessThan(bounds.x + bounds.width)
    expect(position.y + radius).toBeLessThan(bounds.y + bounds.height)
    for (const desk of state.office.desks) {
      expect(circleOverlapsRect(position, radius, desk.bounds)).toBe(false)
    }
  })

  it('has unique desk ids and seats centred just below their desks', () => {
    const ids = state.office.desks.map((desk) => desk.id)
    expect(new Set(ids).size).toBe(ids.length)
    for (const desk of state.office.desks) {
      expect(desk.seat.x).toBe(desk.bounds.x + desk.bounds.width / 2)
      expect(desk.seat.y).toBeGreaterThan(desk.bounds.y + desk.bounds.height)
    }
  })

  it('lets the player stand within whip reach and interaction range of every desk', () => {
    // Standing just below the seated Clod, its seat is inside the whip range and the desk in reach.
    for (const desk of state.office.desks) {
      const standing = belowClod(desk)
      expect(distance(standing, desk.seat)).toBeLessThanOrEqual(DEFAULT_GAME_TUNING.whip.range)
      expect(standing.y - (desk.bounds.y + desk.bounds.height)).toBeLessThanOrEqual(
        DEFAULT_GAME_TUNING.interaction.range,
      )
    }
  })

  it('has a next entity number above every existing id, and unique spot and desk ids', () => {
    const ids = [
      ...state.clods.map((clod) => clod.id),
      ...state.office.desks.map((desk) => desk.id),
      ...state.office.deskSpots.map((spot) => spot.id),
    ]
    const numbers = ids.map((id) => Number(id.replace(/^\D+/, '')))
    expect(state.nextEntityNumber).toBeGreaterThan(Math.max(...numbers))
    const deskAndSpot = [...state.office.desks, ...state.office.deskSpots].map((d) => d.id)
    expect(new Set(deskAndSpot).size).toBe(deskAndSpot.length)
  })
})

describe('chainSystems', () => {
  it('runs systems in order and collects events', () => {
    const order: string[] = []
    const event: GameEvent = { kind: 'purchase-rejected', reason: 'desk-occupied' }
    const make =
      (name: string, tokens: number, events: readonly GameEvent[]): System =>
      (state) => {
        order.push(name)
        return { state: new GameState({ ...state, tokens }), events }
      }
    const result = chainSystems([make('a', 1, []), make('b', 2, [event])])(
      createOfficeState(),
      baseInput,
    )
    expect(order).toEqual(['a', 'b'])
    expect(result.state.tokens).toBe(2)
    expect(withoutTickEvents(result.events)).toEqual([event])
  })
})

describe('createOfficeScene', () => {
  it('moves the player', () => {
    const scene = createOfficeScene()
    const next = scene.step(scene.initialState, {
      ...baseInput,
      actions: [{ kind: 'move', direction: { x: 1, y: 0 } }],
    }).state
    expect(next.player.position.x).toBeGreaterThan(scene.initialState.player.position.x)
  })

  it('whips the starting Clod from below its desk and pays tokens', () => {
    const scene = createOfficeScene()
    const [desk] = scene.initialState.office.desks
    if (desk === undefined) throw new Error('no desk')
    const start = scene.initialState.withPlayer(
      new Player({
        ...scene.initialState.player,
        position: belowClod(desk),
      }),
    )
    const cracked = scene.step(start, {
      ...baseInput,
      actions: [{ kind: 'whip', aim: { kind: 'facing' } }],
    })
    // The sweep reaches the seat only at the end of the swing.
    const swung = scene.step(cracked.state, {
      ...baseInput,
      stepSeconds: whipStats(DEFAULT_GAME_TUNING, 0).swingSeconds,
    })
    expect(swung.events.some((event) => event.kind === 'clod-whipped')).toBe(true)
    expect(swung.state.tokens).toBeGreaterThan(0)
  })

  it('adds an empty desk with the office upgrade, where interact buys a Clod', () => {
    const scene = createOfficeScene()
    const upgraded = scene.step(scene.initialState, {
      ...baseInput,
      actions: [{ kind: 'debug', command: { kind: 'upgrade-office' } }],
    }).state
    const desk = upgraded.office.desks[1]
    if (desk === undefined) throw new Error('no new desk')
    expect(upgraded.office.desks).toHaveLength(2)
    const buy = { ...baseInput, actions: [{ kind: 'buy-clod', deskId: desk.id }] } as const
    const far = new GameState({ ...upgraded, tokens: 30_000 })
    expect(withoutTickEvents(scene.step(far, buy).events)).toEqual([
      { kind: 'purchase-rejected', reason: 'out-of-range' },
    ])
    const near = far.withPlayer(
      new Player({ ...far.player, position: belowClod(desk) }),
    )
    const result = scene.step(near, { ...baseInput, actions: [{ kind: 'interact' }] })
    expect(result.state.clods).toHaveLength(2)
    // The price is paid; only this step's income is left.
    expect(result.state.tokens).toBeLessThan(10)
  })

  it('upgrades the starting Clod with interact, and spending the tokens slows progress', () => {
    const scene = createOfficeScene()
    const [desk] = scene.initialState.office.desks
    if (desk === undefined) throw new Error('no desk')
    const start = new GameState({
      ...scene.initialState,
      tokens: 60_000,
      progress: new PortProgress({ stage: 'it-runs', completion: 0, completedStages: [] }),
      player: new Player({
        ...scene.initialState.player,
        position: belowClod(desk),
      }),
    })
    const upgraded = scene.step(start, { ...baseInput, actions: [{ kind: 'interact' }] })
    expect(withoutTickEvents(upgraded.events)).toEqual([{ kind: 'clod-upgraded', clodId: 'clod-1', tier: 'pro' }])
    const gain = (state: GameState): number =>
      scene.step(state, baseInput).state.progress.completion - state.progress.completion
    expect(gain(upgraded.state)).toBeLessThan(gain(start))
  })

  it('sends a troll in, hits the Clod on arrival, and enough whips defeat it', () => {
    const scene = createOfficeScene()
    let state = scene.initialState.withTrollSchedule({ secondsUntilNext: 0.01, swarm: EMPTY_SWARM_BAG })
    const kinds: string[] = []
    for (let i = 0; i < 60 * 12 && !kinds.includes('enemy-arrived'); i += 1) {
      const result = scene.step(state, baseInput)
      state = result.state
      kinds.push(...result.events.map((event) => event.kind))
    }
    expect(kinds).toContain('enemy-arrived')
    expect(state.clods[0]?.activity.kind).toBe('working')
    expect(state.clods[0]?.motivation).toBeLessThan(1)
    const troll = state.enemies[0]
    if (troll === undefined) throw new Error('no troll')
    const whipper = state.withPlayer(
      new Player({ ...state.player, position: { x: troll.position.x, y: troll.position.y + 30 } }),
    )
    let current = whipper.withClods(whipper.clods.map((clod) => clod.withMotivation(0.5)))
    const events: string[] = []
    // Enough swings to take the troll's health: 100 at 20 damage per hit.
    for (let swing = 0; swing < 5; swing += 1) {
      // Each hit pushes the troll back, so the player follows it up to 30 below it, as before.
      const foe = current.enemies[0]
      if (foe !== undefined) {
        current = current.withPlayer(
          new Player({ ...current.player, position: { x: foe.position.x, y: foe.position.y + 30 } }),
        )
      }
      // Crack, then let the swing run out, collecting events from both steps.
      const cracked = scene.step(current, {
        ...baseInput,
        actions: [{ kind: 'whip', aim: { kind: 'facing' } }],
      })
      const ran = scene.step(cracked.state, {
        ...baseInput,
        stepSeconds: whipStats(DEFAULT_GAME_TUNING, 0).swingSeconds,
      })
      current = ran.state
      events.push(...cracked.events.map((event) => event.kind))
      events.push(...ran.events.map((event) => event.kind))
    }
    expect(events.filter((kind) => kind === 'enemy-hit')).toHaveLength(5)
    expect(events.filter((kind) => kind === 'enemy-defeated')).toHaveLength(1)
    expect(events.indexOf('enemy-defeated')).toBe(events.lastIndexOf('enemy-hit') + 1)
    expect(current.enemies).toHaveLength(0)
    // The freed Clod has motivation left, so it goes back to work, not to fleeing.
    expect(current.clods[0]?.activity).toEqual({ kind: 'working' })
  })

  it('locks the office upgrade, unlocks it after stage 1 and opens a room', () => {
    const scene = createOfficeScene()
    const { jayson } = scene.initialState.office
    const atJayson = new GameState({
      ...scene.initialState,
      tokens: 150_000,
      progress: new PortProgress({ stage: 'it-boots', completion: 0.99, completedStages: [] }),
      player: new Player({
        ...scene.initialState.player,
        position: { x: jayson.bounds.x + 16, y: jayson.bounds.y + 50 },
      }),
    })
    const upgrade = { ...baseInput, actions: [{ kind: 'upgrade-office' }] } as const
    expect(withoutTickEvents(scene.step(atJayson, upgrade).events)).toEqual([
      { kind: 'purchase-rejected', reason: 'office-upgrade-locked' },
    ])
    const done = scene.step(atJayson, { ...baseInput, stepSeconds: 2 })
    expect(withoutTickEvents(done.events).map((event) => event.kind)).toContain('stage-started')
    expect(done.state.shop.officeUpgrade).toEqual({ kind: 'available', price: 1_500 })
    expect(done.state.shop.whipUpgrade.kind).toBe('available')
    const result = scene.step(done.state, upgrade)
    expect(withoutTickEvents(result.events)).toEqual([{ kind: 'office-upgraded', level: 2 }])
    expect(result.state.office.lockedRooms).toHaveLength(5)
    expect(result.state.office.desks).toHaveLength(2)
  })

  it('unlocks office level 6 when the last stage starts', () => {
    const scene = createOfficeScene()
    const almost = scene.initialState.withProgress(
      new PortProgress({
        stage: 'native-pc',
        completion: 0.9999,
        completedStages: ['it-boots', 'it-runs', 'it-renders', 'it-performs'],
      }),
    )
    const done = scene.step(almost, { ...baseInput, stepSeconds: 2 }).state
    expect(done.progress.stage).toBe('modding')
    expect(done.shop.unlockedOfficeLevel).toBe(6)
    let state = done
    for (let level = 2; level <= 6; level += 1) {
      state = scene.step(state, {
        ...baseInput,
        actions: [{ kind: 'debug', command: { kind: 'upgrade-office' } }],
      }).state
    }
    expect(state.office.level).toBe(6)
    expect(state.office.desks).toHaveLength(6)
    expect(state.shop.officeUpgrade).toEqual({ kind: 'max-level' })
  })
})
