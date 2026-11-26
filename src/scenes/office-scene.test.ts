import { describe, expect, it } from 'vitest'
import { circleOverlapsRect, distance } from '../core'
import type { GameEvent, GameState, System } from '../core'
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
    // Standing just below a desk, the whip target is 56 ahead and hits within 28.
    for (const desk of state.office.desks) {
      const standing = {
        x: desk.seat.x,
        y: desk.bounds.y + desk.bounds.height + state.player.radius + 8,
      }
      const target = { x: standing.x, y: standing.y - 56 }
      expect(distance(target, desk.seat)).toBeLessThanOrEqual(28)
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
    const event: GameEvent = { kind: 'purchase-rejected', reason: 'no-free-desk' }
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
    const result = scene.step(rich, { ...baseInput, actions: [{ kind: 'buy-clod' }] })
    expect(result.state.clods).toHaveLength(2)
    expect(result.state.tokens).toBe(0)
  })
})
