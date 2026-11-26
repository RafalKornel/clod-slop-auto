import { describe, expect, it } from 'vitest'
import type { ClodId, GameState, Troll } from '../core'
import { makeClod, makeInput, makeState } from './testing'
import { createTrollRule, removeTroll } from './trolls'
import { DEFAULT_GAME_TUNING } from './tuning'
import { createWhipRule } from './whip'

const rule = createTrollRule(DEFAULT_GAME_TUNING)
const { troll: tuning } = DEFAULT_GAME_TUNING

// Desk 1 bounds are y 80..112, so the spot below it is y = 112 + 10 + 6 = 128.
const SPOT = { x: 100, y: 128 }

function walkingTroll(position = SPOT, id: Troll['id'] = 'troll-7'): Troll {
  return {
    id,
    variant: 'eta-guy',
    position,
    radius: 10,
    health: 3,
    maxHealth: 3,
    activity: { kind: 'walking', target: SPOT, clodId: 'clod-1' },
  }
}

function spammingTroll(clodId: ClodId): Troll {
  return {
    id: 'troll-7',
    variant: 'eta-guy',
    position: SPOT,
    radius: 10,
    health: 3,
    maxHealth: 3,
    activity: { kind: 'spamming', clodId },
  }
}

describe('troll schedule', () => {
  it('counts down without spawning before it reaches zero', () => {
    const state = makeState({ trollSchedule: { secondsUntilNext: 5 } })
    const result = rule(state, makeInput({ stepSeconds: 1 }))
    expect(result.state.trollSchedule.secondsUntilNext).toBe(4)
    expect(result.state.trolls).toHaveLength(0)
  })

  it('spawns a troll at the entrance walking to the spot below the desk', () => {
    const state = makeState({ trollSchedule: { secondsUntilNext: 0.5 } })
    const result = rule(state, makeInput({ stepSeconds: 1, random: () => 0 }))
    expect(result.state.trolls).toEqual([
      {
        id: 'troll-2',
        variant: 'eta-guy',
        position: state.office.entrance,
        radius: tuning.radius,
        health: tuning.health,
        maxHealth: tuning.health,
        activity: { kind: 'walking', target: SPOT, clodId: 'clod-1' },
      },
    ])
    expect(result.state.nextEntityNumber).toBe(3)
    expect(result.state.trollSchedule.secondsUntilNext).toBe(tuning.minIntervalSeconds)
  })

  it('draws the next interval from the range using the random source', () => {
    const state = makeState({ trollSchedule: { secondsUntilNext: 0 } })
    const result = rule(state, makeInput({ random: () => 0.5 }))
    const middle = (tuning.minIntervalSeconds + tuning.maxIntervalSeconds) / 2
    expect(result.state.trollSchedule.secondsUntilNext).toBeCloseTo(middle)
  })

  it('does not spawn without Clods, but resets the timer', () => {
    const state = makeState({ clods: [], trollSchedule: { secondsUntilNext: 0 } })
    const result = rule(state, makeInput())
    expect(result.state.trolls).toHaveLength(0)
    expect(result.state.trollSchedule.secondsUntilNext).toBeGreaterThan(0)
  })

  it('respects the cap on simultaneous trolls', () => {
    const state = makeState({
      clods: [makeClod(), makeClod({ id: 'clod-2', deskId: 'desk-2' })],
      trolls: [walkingTroll({ x: 0, y: 0 }, 'troll-8'), walkingTroll({ x: 0, y: 0 }, 'troll-9')],
      trollSchedule: { secondsUntilNext: 0 },
    })
    const capped = { ...DEFAULT_GAME_TUNING, troll: { ...tuning, maxSimultaneous: 2 } }
    const result = createTrollRule(capped)(state, makeInput())
    expect(result.state.trolls).toHaveLength(2)
  })

  it('does not send a second troll to a Clod that is already claimed', () => {
    const state = makeState({
      trolls: [walkingTroll({ x: 0, y: 0 })],
      trollSchedule: { secondsUntilNext: 0 },
    })
    const result = rule(state, makeInput())
    expect(result.state.trolls).toHaveLength(1)
  })
})

describe('troll arrival', () => {
  it('switches to spamming, distracts the Clod and emits troll-arrived', () => {
    const state = makeState({ trolls: [walkingTroll()] })
    const result = rule(state, makeInput())
    expect(result.state.trolls[0]?.activity).toEqual({ kind: 'spamming', clodId: 'clod-1' })
    expect(result.state.clods[0]?.activity).toEqual({ kind: 'distracted', trollId: 'troll-7' })
    expect(result.events).toEqual([{ kind: 'troll-arrived', trollId: 'troll-7' }])
  })

  it('keeps walking while still far from the target', () => {
    const state = makeState({ trolls: [walkingTroll({ x: 100, y: 200 })] })
    const result = rule(state, makeInput())
    expect(result.state.trolls[0]?.activity.kind).toBe('walking')
    expect(result.events).toEqual([])
  })

  it('gives up (removed) when no free Clod is left at arrival', () => {
    const state = makeState({ clods: [], trolls: [walkingTroll()] })
    const result = rule(state, makeInput())
    expect(result.state.trolls).toHaveLength(0)
    expect(result.events).toEqual([{ kind: 'troll-removed', trollId: 'troll-7' }])
  })
})

describe('troll consistency', () => {
  it('removes a spamming troll whose Clod is gone', () => {
    const state = makeState({ clods: [], trolls: [spammingTroll('clod-1')] })
    const result = rule(state, makeInput())
    expect(result.state.trolls).toHaveLength(0)
    expect(result.events).toEqual([{ kind: 'troll-removed', trollId: 'troll-7' }])
  })

  it('re-distracts a Clod that went back to work under a spamming troll', () => {
    const state = makeState({ trolls: [spammingTroll('clod-1')] })
    const result = rule(state, makeInput())
    expect(result.state.clods[0]?.activity).toEqual({ kind: 'distracted', trollId: 'troll-7' })
  })

  it('returns a Clod to work when its distracting troll has vanished', () => {
    const state = makeState({
      clods: [makeClod({ activity: { kind: 'distracted', trollId: 'troll-7' } })],
    })
    expect(rule(state, makeInput()).state.clods[0]?.activity).toEqual({ kind: 'working' })
  })
})

describe('removeTroll', () => {
  it('removes the troll, frees its Clod and emits the event', () => {
    const state: GameState = makeState({
      clods: [makeClod({ activity: { kind: 'distracted', trollId: 'troll-7' } })],
      trolls: [spammingTroll('clod-1')],
    })
    const result = removeTroll(state, 'troll-7')
    expect(result.state.trolls).toHaveLength(0)
    expect(result.state.clods[0]?.activity).toEqual({ kind: 'working' })
    expect(result.events).toEqual([{ kind: 'troll-removed', trollId: 'troll-7' }])
  })

  it('sends a freed Clod with no motivation to slacking, not working', () => {
    const state = makeState({
      clods: [makeClod({ motivation: 0, activity: { kind: 'distracted', trollId: 'troll-7' } })],
      trolls: [spammingTroll('clod-1')],
    })
    expect(removeTroll(state, 'troll-7').state.clods[0]?.activity).toEqual({ kind: 'slacking' })
  })
})

describe('whip against trolls', () => {
  const whip = createWhipRule(DEFAULT_GAME_TUNING)
  const whipInput = makeInput({ actions: [{ kind: 'whip', aim: { kind: 'facing' } }] })

  it('removes a troll in reach and does not hit the Clod, even a close one', () => {
    // Player at (100, 140) facing up: target (100, 84), on top of Clod 1's seat (100, 100).
    const state = makeState({
      clods: [makeClod({ motivation: 0.2, activity: { kind: 'distracted', trollId: 'troll-7' } })],
      trolls: [{ ...spammingTroll('clod-1'), position: { x: 100, y: 90 } }],
    })
    const result = whip(state, whipInput)
    expect(result.state.trolls).toHaveLength(0)
    expect(result.state.clods[0]?.activity).toEqual({ kind: 'working' })
    expect(result.state.clods[0]?.motivation).toBe(0.2)
    expect(result.state.tokens).toBe(0)
    expect(result.events.map((event) => event.kind)).toEqual(['whip-cracked', 'troll-removed'])
    expect(result.state.player.whip.kind).toBe('swinging')
  })

  it('ignores a troll out of reach and whips the Clod as usual', () => {
    const state = makeState({
      clods: [makeClod({ motivation: 0.2 })],
      trolls: [walkingTroll({ x: 300, y: 250 })],
    })
    const result = whip(state, whipInput)
    expect(result.state.trolls).toHaveLength(1)
    expect(result.events.map((event) => event.kind)).toContain('clod-whipped')
  })

  it('whipping a distracted Clod pays out but does not end the distraction', () => {
    const state = makeState({
      clods: [makeClod({ motivation: 0.2, activity: { kind: 'distracted', trollId: 'troll-7' } })],
      trolls: [{ ...spammingTroll('clod-1'), position: { x: 300, y: 250 } }],
    })
    const result = whip(state, whipInput)
    expect(result.state.clods[0]?.motivation).toBe(1)
    expect(result.state.clods[0]?.activity.kind).toBe('distracted')
    expect(result.state.tokens).toBeGreaterThan(0)
  })
})
