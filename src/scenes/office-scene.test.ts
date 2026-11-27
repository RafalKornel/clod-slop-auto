import { describe, expect, it } from 'vitest'
import {
  GameState,
  PortProgress,
  Player,
  circleOverlapsRect,
  distance,
  isDeskSpotOpen,
} from '../core'
import type { GameEvent, System } from '../core'
import { DEFAULT_GAME_TUNING } from '../game'
import { withoutTickEvents } from '../game/testing'
import { chainSystems } from './chain-systems'
import { createOfficeState } from './office-layout'
import { createOfficeScene } from './office-scene'

const baseInput = { actions: [], stepSeconds: 1 / 60, random: () => 0.5 } as const

describe('createOfficeState', () => {
  const state = createOfficeState()

  it('starts with 2 desks, 4 locked desk spots, one Clod and no tokens', () => {
    expect(state.office.desks).toHaveLength(2)
    expect(state.office.deskSpots).toHaveLength(4)
    expect(state.office.deskSpots.some((spot) => isDeskSpotOpen(spot, state.progress))).toBe(false)
    expect(state.clods).toHaveLength(1)
    expect(state.tokens).toBe(0)
  })

  it('starts with the documented prices', () => {
    expect(state.shop.clodPrice).toBe(20)
    expect(state.shop.deskPrice).toBe(30)
    expect(state.shop.tierUpgradePrices).toEqual({ free: 40, pro: 120, max: 360 })
    expect(state.shop.officeUpgrade).toEqual({ kind: 'locked' })
  })

  it('keeps desks, spots, the TV, the Maestro desk and the drum kit apart and inside the office', () => {
    const rects = [
      ...state.office.desks.map((desk) => desk.bounds),
      ...state.office.deskSpots.map((spot) => spot.bounds),
      state.office.tv.bounds,
      state.office.maestroDesk.bounds,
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

  it('has unique desk ids and seats inside their desks', () => {
    const ids = state.office.desks.map((desk) => desk.id)
    expect(new Set(ids).size).toBe(ids.length)
    for (const desk of state.office.desks) {
      expect(desk.seat.x).toBeGreaterThan(desk.bounds.x)
      expect(desk.seat.x).toBeLessThan(desk.bounds.x + desk.bounds.width)
      expect(desk.seat.y).toBeGreaterThan(desk.bounds.y)
      expect(desk.seat.y).toBeLessThan(desk.bounds.y + desk.bounds.height)
    }
  })

  it('lets the player stand within whip reach of every desk', () => {
    // Standing just below a desk, the seat is inside the whip range.
    for (const desk of state.office.desks) {
      const standing = {
        x: desk.seat.x,
        y: desk.bounds.y + desk.bounds.height + state.player.radius + 8,
      }
      expect(distance(standing, desk.seat)).toBeLessThanOrEqual(DEFAULT_GAME_TUNING.whip.range)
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
        position: { x: desk.seat.x, y: desk.bounds.y + desk.bounds.height + 18 },
      }),
    )
    const cracked = scene.step(start, {
      ...baseInput,
      actions: [{ kind: 'whip', aim: { kind: 'facing' } }],
    })
    // The sweep reaches the seat only at the end of the swing.
    const swung = scene.step(cracked.state, {
      ...baseInput,
      stepSeconds: DEFAULT_GAME_TUNING.whip.swingSeconds,
    })
    expect(swung.events.some((event) => event.kind === 'clod-whipped')).toBe(true)
    expect(swung.state.tokens).toBeGreaterThan(0)
  })

  it('buys a Clod at an empty desk once the player is close and has the tokens', () => {
    const scene = createOfficeScene()
    const desk = scene.initialState.office.desks[1]
    if (desk === undefined) throw new Error('no desk')
    const buy = { ...baseInput, actions: [{ kind: 'buy-clod', deskId: desk.id }] } as const
    const far = new GameState({ ...scene.initialState, tokens: 20 })
    expect(withoutTickEvents(scene.step(far, buy).events)).toEqual([
      { kind: 'purchase-rejected', reason: 'out-of-range' },
    ])
    const near = far.withPlayer(
      new Player({ ...far.player, position: { x: desk.seat.x, y: desk.bounds.y + desk.bounds.height + 18 } }),
    )
    const result = scene.step(near, buy)
    expect(result.state.clods).toHaveLength(2)
    expect(result.state.tokens).toBe(0)
  })

  it('buys a desk at a spot with interact, then a Clod at the new desk', () => {
    const scene = createOfficeScene()
    const spot = scene.initialState.office.deskSpots[0]
    if (spot === undefined) throw new Error('no spot')
    const below = { x: spot.seat.x, y: spot.bounds.y + spot.bounds.height + 18 }
    const start = new GameState({
      ...scene.initialState,
      tokens: 1000,
      // The first spot opens at the first milestone.
      progress: scene.initialState.progress.withCompletion(0.25),
      player: new Player({ ...scene.initialState.player, position: below }),
    })
    const bought = scene.step(start, { ...baseInput, actions: [{ kind: 'interact' }] })
    expect(withoutTickEvents(bought.events).map((event) => event.kind)).toEqual(['desk-purchased'])
    expect(bought.state.office.desks).toHaveLength(3)
    expect(bought.state.office.deskSpots).toHaveLength(3)
    expect(bought.state.shop.deskPrice).toBe(30)
    // The spot is now an empty desk: interact buys a Clod there.
    const clod = scene.step(bought.state, { ...baseInput, actions: [{ kind: 'interact' }] })
    expect(withoutTickEvents(clod.events).map((event) => event.kind)).toEqual(['clod-purchased'])
  })

  it('upgrades the starting Clod with interact, and spending the tokens slows progress', () => {
    const scene = createOfficeScene()
    const [desk] = scene.initialState.office.desks
    if (desk === undefined) throw new Error('no desk')
    const start = new GameState({
      ...scene.initialState,
      tokens: 40,
      progress: new PortProgress({ stage: 'it-runs', completion: 0, completedStages: [] }),
      player: new Player({
        ...scene.initialState.player,
        position: { x: desk.seat.x, y: desk.bounds.y + desk.bounds.height + 18 },
      }),
    })
    const upgraded = scene.step(start, { ...baseInput, actions: [{ kind: 'interact' }] })
    expect(withoutTickEvents(upgraded.events)).toEqual([{ kind: 'clod-upgraded', clodId: 'clod-1', tier: 'pro' }])
    const holding = scene.step(start, baseInput).state.progress.completion
    const spent = scene.step(upgraded.state, baseInput).state.progress.completion
    expect(spent).toBeLessThan(holding)
  })

  it('sends a troll in, hits the Clod on arrival, and enough whips defeat it', () => {
    const scene = createOfficeScene()
    let state = scene.initialState.withTrollSchedule({ secondsUntilNext: 0.01 })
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
      // Crack, then let the swing run out, collecting events from both steps.
      const cracked = scene.step(current, {
        ...baseInput,
        actions: [{ kind: 'whip', aim: { kind: 'facing' } }],
      })
      const ran = scene.step(cracked.state, {
        ...baseInput,
        stepSeconds: DEFAULT_GAME_TUNING.whip.swingSeconds,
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

  it('locks the office upgrade, unlocks it after stage 1 and enlarges the room', () => {
    const scene = createOfficeScene()
    const { maestroDesk } = scene.initialState.office
    const atMaestro = new GameState({
      ...scene.initialState,
      tokens: 1000,
      progress: new PortProgress({ stage: 'it-boots', completion: 0.99, completedStages: [] }),
      player: new Player({
        ...scene.initialState.player,
        position: { x: maestroDesk.bounds.x + 32, y: maestroDesk.bounds.y + 50 },
      }),
    })
    const upgrade = { ...baseInput, actions: [{ kind: 'upgrade-office' }] } as const
    expect(withoutTickEvents(scene.step(atMaestro, upgrade).events)).toEqual([
      { kind: 'purchase-rejected', reason: 'office-upgrade-locked' },
    ])
    const done = scene.step(atMaestro, { ...baseInput, stepSeconds: 2 })
    expect(withoutTickEvents(done.events).map((event) => event.kind)).toContain('stage-started')
    expect(done.state.shop.officeUpgrade.kind).toBe('available')
    const result = scene.step(done.state, upgrade)
    expect(withoutTickEvents(result.events)).toEqual([{ kind: 'office-upgraded', level: 2 }])
    expect(result.state.office.bounds.width).toBe(800)
    expect(result.state.office.deskSpots).toHaveLength(8)
  })

  it('opens a desk spot per quarter of a stage, the 4th with the level 2 upgrade', () => {
    const scene = createOfficeScene()
    const { maestroDesk } = scene.initialState.office
    const open = (state: GameState): readonly boolean[] =>
      state.office.deskSpots.map((spot) => isDeskSpotOpen(spot, state.progress))
    const at = (state: GameState, completion: number): GameState =>
      state.withProgress(state.progress.withCompletion(completion))
    const almostDone = new GameState({
      ...scene.initialState,
      tokens: 1000,
      progress: new PortProgress({ stage: 'it-boots', completion: 0.9999, completedStages: [] }),
      player: new Player({
        ...scene.initialState.player,
        position: { x: maestroDesk.bounds.x + 32, y: maestroDesk.bounds.y + 50 },
      }),
    })
    expect(open(almostDone)).toEqual([true, true, true, false])
    expect(almostDone.shop.officeUpgrade.kind).toBe('locked')

    const done = scene.step(almostDone, { ...baseInput, stepSeconds: 2 }).state
    expect(done.progress.stage).toBe('it-runs')
    expect(open(done)).toEqual([true, true, true, true])
    expect(done.shop.officeUpgrade.kind).toBe('available')

    const upgraded = scene.step(done, { ...baseInput, actions: [{ kind: 'upgrade-office' }] }).state
    expect(upgraded.office.level).toBe(2)
    const first = [true, true, true, true]
    expect(open(at(upgraded, 0.24))).toEqual([...first, false, false, false, false])
    expect(open(at(upgraded, 0.25))).toEqual([...first, true, false, false, false])
    expect(open(at(upgraded, 0.5))).toEqual([...first, true, true, false, false])
    expect(open(at(upgraded, 0.75))).toEqual([...first, true, true, true, false])
    const next = scene.step(at(upgraded, 0.9999), { ...baseInput, stepSeconds: 5 }).state
    expect(next.progress.stage).toBe('it-renders')
    expect(open(next)).toEqual([...first, true, true, true, true])
  })

  it('opens the spots of a level bought late at once, as far as their milestones are reached', () => {
    const scene = createOfficeScene()
    const { maestroDesk } = scene.initialState.office
    const late = new GameState({
      ...scene.initialState,
      tokens: 1000,
      progress: new PortProgress({
        stage: 'it-renders',
        completion: 0,
        completedStages: ['it-boots', 'it-runs'],
      }),
      shop: scene.initialState.shop
        .withUnlockedOfficeLevel(2)
        .withOfficeUpgrade({ kind: 'available', price: 150 }),
      player: new Player({
        ...scene.initialState.player,
        position: { x: maestroDesk.bounds.x + 32, y: maestroDesk.bounds.y + 50 },
      }),
    })
    const upgraded = scene.step(late, { ...baseInput, actions: [{ kind: 'upgrade-office' }] }).state
    expect(upgraded.office.deskSpots).toHaveLength(8)
    expect(
      upgraded.office.deskSpots.every((spot) => isDeskSpotOpen(spot, upgraded.progress)),
    ).toBe(true)
  })
})
