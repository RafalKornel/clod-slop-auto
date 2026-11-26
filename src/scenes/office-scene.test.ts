import { describe, expect, it } from 'vitest'
import { circleOverlapsRect, distance } from '../core'
import type { GameEvent, GameState, System } from '../core'
import { DEFAULT_GAME_TUNING } from '../game'
import { chainSystems } from './chain-systems'
import { createOfficeState } from './office-layout'
import { createOfficeScene } from './office-scene'

const baseInput = { actions: [], stepSeconds: 1 / 60, random: () => 0.5 } as const

describe('createOfficeState', () => {
  const state = createOfficeState()

  it('starts with 4 desks, one Clod, no tokens and a price of 20', () => {
    expect(state.office.desks).toHaveLength(4)
    expect(state.clods).toHaveLength(1)
    expect(state.tokens).toBe(0)
    expect(state.shop.clodPrice).toBe(20)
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

  it('has a next entity number above every existing id', () => {
    const used = state.clods.map((clod) => Number(clod.id.replace('clod-', '')))
    expect(state.nextEntityNumber).toBeGreaterThan(Math.max(...used))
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
        return { state: { ...state, tokens }, events }
      }
    const result = chainSystems([make('a', 1, []), make('b', 2, [event])])(
      createOfficeState(),
      baseInput,
    )
    expect(order).toEqual(['a', 'b'])
    expect(result.state.tokens).toBe(2)
    expect(result.events).toEqual([event])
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
    const start: GameState = {
      ...scene.initialState,
      player: {
        ...scene.initialState.player,
        position: { x: desk.seat.x, y: desk.bounds.y + desk.bounds.height + 18 },
      },
    }
    const result = scene.step(start, {
      ...baseInput,
      actions: [{ kind: 'whip', aim: { kind: 'facing' } }],
    })
    expect(result.events.some((event) => event.kind === 'clod-whipped')).toBe(true)
    expect(result.state.tokens).toBeGreaterThan(0)
  })

  it('buys a Clod once the player has enough tokens', () => {
    const scene = createOfficeScene()
    const rich: GameState = { ...scene.initialState, tokens: 20 }
    const result = scene.step(rich, { ...baseInput, actions: [{ kind: 'buy-clod', deskId: 'desk-2' }] })
    expect(result.state.clods).toHaveLength(2)
    expect(result.state.tokens).toBe(0)
  })

  it('sends a troll in, distracts the Clod on arrival, and three whips defeat it', () => {
    const scene = createOfficeScene()
    let state: GameState = {
      ...scene.initialState,
      trollSchedule: { secondsUntilNext: 0.01 },
    }
    const kinds: string[] = []
    for (let i = 0; i < 60 * 12 && !kinds.includes('troll-arrived'); i += 1) {
      const result = scene.step(state, baseInput)
      state = result.state
      kinds.push(...result.events.map((event) => event.kind))
    }
    expect(kinds).toContain('troll-arrived')
    expect(state.clods[0]?.activity.kind).toBe('distracted')
    const troll = state.trolls[0]
    if (troll === undefined) throw new Error('no troll')
    const whipper: GameState = {
      ...state,
      player: { ...state.player, position: { x: troll.position.x, y: troll.position.y + 30 } },
    }
    let current: GameState = {
      ...whipper,
      clods: whipper.clods.map((clod) => ({ ...clod, motivation: 0.5 })),
    }
    const events: string[] = []
    for (let swing = 0; swing < 3; swing += 1) {
      // Wait out the swing (0.35 s), then swing again.
      current = scene.step(current, { ...baseInput, stepSeconds: 0.4 }).state
      const result = scene.step(current, {
        ...baseInput,
        actions: [{ kind: 'whip', aim: { kind: 'facing' } }],
      })
      current = result.state
      events.push(...result.events.map((event) => event.kind))
    }
    expect(events.filter((kind) => kind === 'troll-hit')).toHaveLength(3)
    expect(events.filter((kind) => kind === 'troll-defeated')).toHaveLength(1)
    expect(events.indexOf('troll-defeated')).toBe(events.lastIndexOf('troll-hit') + 1)
    expect(current.trolls).toHaveLength(0)
    // The freed Clod has motivation left, so it goes back to work, not to slacking.
    expect(current.clods[0]?.activity).toEqual({ kind: 'working' })
  })
})
