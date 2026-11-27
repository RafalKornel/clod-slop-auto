import { describe, expect, it } from 'vitest'
import { createMotivationRule } from './motivation'
import { makeClod, makeInput, makeState } from './testing'
import { DEFAULT_GAME_TUNING } from './tuning'

const rule = createMotivationRule(DEFAULT_GAME_TUNING)

describe('motivation rule', () => {
  it('drains a working Clod over time', () => {
    const result = rule(makeState(), makeInput({ stepSeconds: 1 }))
    expect(result.state.clods[0]?.motivation).toBeCloseTo(0.92)
  })

  it('sends an empty Clod fleeing from its seat once, with an event', () => {
    const state = makeState({ clods: [makeClod({ motivation: 0.01 })] })
    const result = rule(state, makeInput({ stepSeconds: 1 }))
    expect(result.state.clods[0]?.motivation).toBe(0)
    expect(result.state.clods[0]?.activity).toEqual({ kind: 'fleeing', position: { x: 100, y: 100 }, heading: 0, secondsUntilTurn: 0 })
    expect(result.events).toEqual([{ kind: 'clod-started-fleeing', clodId: 'clod-1' }])
    const again = rule(result.state, makeInput({ stepSeconds: 1 }))
    expect(again.events).toEqual([])
  })

  it('walks a Clod that froze off its seat back to the seat when the cooldown ends', () => {
    const frozen = { kind: 'rate-limited' as const, remainingSeconds: 0.5, position: { x: 150, y: 60 } }
    const state = makeState({ clods: [makeClod({ motivation: 0.2, activity: frozen })] })
    const after = rule(state, makeInput({ stepSeconds: 0.5 })).state.clods[0]
    expect(after?.activity).toEqual({ kind: 'returning', position: { x: 150, y: 60 } })
    expect(after?.motivation).toBe(0.5)
  })

  it('puts a returning Clod back to work once it reaches its seat', () => {
    const seat = { x: 100, y: 100 }
    const arrived = makeState({
      clods: [makeClod({ motivation: 0.2, activity: { kind: 'returning', position: { x: 101, y: 100 } } })],
    })
    expect(rule(arrived, makeInput()).state.clods[0]?.activity).toEqual({ kind: 'working' })
    const far = makeState({
      clods: [makeClod({ motivation: 0.2, activity: { kind: 'returning', position: { x: 150, y: 100 } } })],
    })
    const stillWalking = rule(far, makeInput()).state.clods[0]
    expect(stillWalking?.activity).toEqual({ kind: 'returning', position: { x: 150, y: 100 } })
    expect(seat).toEqual({ x: 100, y: 100 })
  })

  it('leaves fleeing Clods alone here (physics moves them)', () => {
    const state = makeState({
      clods: [makeClod({ motivation: 0, activity: { kind: 'fleeing', position: { x: 150, y: 60 }, heading: 0, secondsUntilTurn: 0 } })],
    })
    expect(rule(state, makeInput()).state).toEqual(state)
  })

  it('counts a rate limit down, then resumes work at recovered motivation', () => {
    const state = makeState({
      clods: [makeClod({ activity: { kind: 'rate-limited', remainingSeconds: 1, position: null } })],
    })
    const mid = rule(state, makeInput({ stepSeconds: 0.5 }))
    expect(mid.state.clods[0]?.activity).toEqual({
      kind: 'rate-limited',
      remainingSeconds: 0.5,
      position: null,
    })
    expect(mid.state.clods[0]?.motivation).toBe(1)
    const done = rule(mid.state, makeInput({ stepSeconds: 0.5 }))
    expect(done.state.clods[0]?.activity).toEqual({ kind: 'working' })
    expect(done.state.clods[0]?.motivation).toBe(0.5)
  })

  it('drains slower on better tiers, as a share of their bigger bar', () => {
    const remaining = (['free', 'pro', 'max', 'ultra'] as const).map((tier) => {
      const state = makeState({ clods: [makeClod({ tier })] })
      return rule(state, makeInput({ stepSeconds: 1 })).state.clods[0]?.motivation ?? -1
    })
    const expected = [0.92, 0.9488, 0.968, 0.984]
    remaining.forEach((value, index) => expect(value).toBeCloseTo(expected[index] ?? -1, 4))
    remaining.slice(1).forEach((value, index) => expect(value).toBeGreaterThan(remaining[index] ?? -1))
  })

  it('empties a full bar in 12.5, 19.53125, 31.25 and 62.5 seconds', () => {
    const seconds = (['free', 'pro', 'max', 'ultra'] as const).map((tier) => {
      const state = makeState({ clods: [makeClod({ tier })] })
      const drop = 1 - (rule(state, makeInput({ stepSeconds: 1 })).state.clods[0]?.motivation ?? 1)
      return 1 / drop
    })
    const expected = [12.5, 19.53125, 31.25, 62.5]
    seconds.forEach((value, index) => expect(value).toBeCloseTo(expected[index] ?? -1, 1))
  })
})
