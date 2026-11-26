import { describe, expect, it } from 'vitest'
import { Troll, type ClodId, type GameState } from '../core'
import { makeClod, makeInput, makeState } from './testing'
import { createTrollRule, damageTroll, removeTroll } from './trolls'
import { DEFAULT_GAME_TUNING } from './tuning'

const rule = createTrollRule(DEFAULT_GAME_TUNING)
const { troll: tuning } = DEFAULT_GAME_TUNING

// Clod 1's seat is (100, 100). A troll 20 below it is already at its spam spot.
const SPOT = { x: 100, y: 120 }
const SEAT = { x: 100, y: 100 }

function walkingTroll(position = SPOT, id: Troll['id'] = 'troll-7'): Troll {
  return new Troll({
    id,
    variant: 'eta-guy',
    position,
    radius: 10,
    health: 3,
    maxHealth: 3,
    activity: { kind: 'walking', target: SEAT, clodId: 'clod-1' },
  })
}

function spammingTroll(clodId: ClodId): Troll {
  return new Troll({
    id: 'troll-7',
    variant: 'eta-guy',
    position: SPOT,
    radius: 10,
    health: 3,
    maxHealth: 3,
    activity: { kind: 'spamming', clodId },
  })
}

describe('troll schedule', () => {
  it('counts down without spawning before it reaches zero', () => {
    const state = makeState({ trollSchedule: { secondsUntilNext: 5 } })
    const result = rule(state, makeInput({ stepSeconds: 1 }))
    expect(result.state.trollSchedule.secondsUntilNext).toBe(4)
    expect(result.state.trolls).toHaveLength(0)
  })

  it('spawns a troll at the entrance walking to the spot beside its Clod', () => {
    const state = makeState({ trollSchedule: { secondsUntilNext: 0.5 } })
    const result = rule(state, makeInput({ stepSeconds: 1, random: () => 0 }))
    const [troll] = result.state.trolls
    expect(troll?.id).toBe('troll-2')
    expect(troll?.position).toEqual(state.office.entrance)
    expect(troll?.activity.kind).toBe('walking')
    if (troll?.activity.kind !== 'walking') return
    // Spam spot: 20 from the seat, on the entrance side (towards (200, 290)).
    expect(troll.activity.clodId).toBe('clod-1')
    expect(troll.activity.target.x).toBeCloseTo(109.31, 2)
    expect(troll.activity.target.y).toBeCloseTo(117.7, 2)
    expect(result.state.nextEntityNumber).toBe(3)
    expect(result.state.trollSchedule.secondsUntilNext).toBe(tuning.minIntervalSeconds)
  })

  it('picks the variant from the third random draw', () => {
    const state = makeState({ trollSchedule: { secondsUntilNext: 0 } })
    const draws = [0.5, 0, 0.99]
    let next = 0
    const random = () => draws[next++] ?? 0
    const result = rule(state, makeInput({ random }))
    expect(next).toBe(3)
    expect(result.state.trolls[0]?.variant).toBe('fake-download-guy')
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

  it('removes a walking troll whose Clod is gone', () => {
    const state = makeState({ clods: [], trolls: [walkingTroll()] })
    const result = rule(state, makeInput())
    expect(result.state.trolls).toHaveLength(0)
    expect(result.events).toEqual([{ kind: 'troll-removed', trollId: 'troll-7' }])
  })
})

describe('troll chase', () => {
  it('walks towards its Clod from far away, aiming at the spot beside it', () => {
    const state = makeState({ trolls: [walkingTroll({ x: 100, y: 200 })] })
    const troll = rule(state, makeInput()).state.trolls[0]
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
    const state = makeState({ clods: [moved], trolls: [walkingTroll({ x: 240, y: 200 })] })
    const troll = rule(state, makeInput()).state.trolls[0]
    expect(troll?.activity.kind).toBe('walking')
    if (troll?.activity.kind !== 'walking') return
    expect(troll.activity.target.x).toBeCloseTo(240, 6)
    expect(troll.activity.target.y).toBeCloseTo(110, 6)
  })

  it('does not spam a fleeing Clod, even when the troll is on top of it', () => {
    const fleeing = makeClod({
      activity: { kind: 'fleeing', position: { x: 100, y: 100 }, heading: 0, secondsUntilTurn: 1 },
    })
    const state = makeState({ clods: [fleeing], trolls: [walkingTroll(SPOT)] })
    const result = rule(state, makeInput())
    expect(result.state.trolls[0]?.activity.kind).toBe('walking')
    expect(result.events).toEqual([])
  })

  it('stops spamming a Clod that starts fleeing and chases it instead', () => {
    const fleeing = makeClod({
      activity: { kind: 'fleeing', position: { x: 100, y: 100 }, heading: 0, secondsUntilTurn: 1 },
    })
    const state = makeState({ clods: [fleeing], trolls: [spammingTroll('clod-1')] })
    const troll = rule(state, makeInput()).state.trolls[0]
    expect(troll?.activity.kind).toBe('walking')
  })

  it('keeps spamming a Clod that is at work, distracting it', () => {
    const state = makeState({ trolls: [spammingTroll('clod-1')] })
    const troll = rule(state, makeInput()).state.trolls[0]
    expect(troll?.activity).toEqual({ kind: 'spamming', clodId: 'clod-1' })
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

  it('sends a freed Clod with no motivation to flee from its seat, not work', () => {
    const state = makeState({
      clods: [makeClod({ motivation: 0, activity: { kind: 'distracted', trollId: 'troll-7' } })],
      trolls: [spammingTroll('clod-1')],
    })
    expect(removeTroll(state, 'troll-7').state.clods[0]?.activity).toEqual({ kind: 'fleeing', position: { x: 100, y: 100 }, heading: 0, secondsUntilTurn: 0 })
  })
})

describe('damageTroll', () => {
  const distracted = makeClod({ activity: { kind: 'distracted', trollId: 'troll-7' } })

  it('lowers health and emits troll-hit', () => {
    const state = makeState({ clods: [distracted], trolls: [spammingTroll('clod-1')] })
    const result = damageTroll(state, 'troll-7', 1)
    expect(result.state.trolls[0]?.health).toBe(2)
    expect(result.state.clods[0]?.activity.kind).toBe('distracted')
    expect(result.events).toEqual([{ kind: 'troll-hit', trollId: 'troll-7', damage: 1 }])
  })

  it('defeats the troll at zero health and frees its Clod', () => {
    const weak = spammingTroll('clod-1').damaged(2)
    const state = makeState({ clods: [distracted], trolls: [weak] })
    const result = damageTroll(state, 'troll-7', 1)
    expect(result.state.trolls).toHaveLength(0)
    expect(result.state.clods[0]?.activity).toEqual({ kind: 'working' })
    expect(result.events).toEqual([
      { kind: 'troll-hit', trollId: 'troll-7', damage: 1 },
      { kind: 'troll-defeated', trollId: 'troll-7' },
    ])
  })

  it('ignores an unknown troll', () => {
    const state = makeState()
    expect(damageTroll(state, 'troll-9', 1)).toEqual({ state, events: [] })
  })
})
