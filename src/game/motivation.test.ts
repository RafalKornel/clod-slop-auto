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

  it('sends an empty Clod slacking once, with an event', () => {
    const state = makeState({ clods: [makeClod({ motivation: 0.01 })] })
    const result = rule(state, makeInput({ stepSeconds: 1 }))
    expect(result.state.clods[0]?.motivation).toBe(0)
    expect(result.state.clods[0]?.activity).toEqual({ kind: 'slacking' })
    expect(result.events).toEqual([{ kind: 'clod-started-slacking', clodId: 'clod-1' }])
    const again = rule(result.state, makeInput({ stepSeconds: 1 }))
    expect(again.events).toEqual([])
  })

  it('drains a distracted Clod faster and sends it slacking at zero', () => {
    const distracted = { kind: 'distracted', trollId: 'troll-1' } as const
    const state = makeState({ clods: [makeClod({ activity: distracted })] })
    const drained = rule(state, makeInput({ stepSeconds: 1 }))
    expect(drained.state.clods[0]?.motivation).toBeCloseTo(0.84)
    const empty = makeState({ clods: [makeClod({ motivation: 0.01, activity: distracted })] })
    const result = rule(empty, makeInput({ stepSeconds: 1 }))
    expect(result.state.clods[0]?.activity).toEqual({ kind: 'slacking' })
    expect(result.events).toEqual([{ kind: 'clod-started-slacking', clodId: 'clod-1' }])
  })

  it('leaves slacking Clods alone', () => {
    const state = makeState({
      clods: [makeClod({ motivation: 0, activity: { kind: 'slacking' } })],
    })
    expect(rule(state, makeInput()).state).toEqual(state)
  })

  it('counts a rate limit down, then resumes work at recovered motivation', () => {
    const state = makeState({
      clods: [makeClod({ activity: { kind: 'rate-limited', remainingSeconds: 1 } })],
    })
    const mid = rule(state, makeInput({ stepSeconds: 0.5 }))
    expect(mid.state.clods[0]?.activity).toEqual({
      kind: 'rate-limited',
      remainingSeconds: 0.5,
    })
    expect(mid.state.clods[0]?.motivation).toBe(1)
    const done = rule(mid.state, makeInput({ stepSeconds: 0.5 }))
    expect(done.state.clods[0]?.activity).toEqual({ kind: 'working' })
    expect(done.state.clods[0]?.motivation).toBe(0.5)
  })

  it('drains slower on better tiers', () => {
    const remaining = (['free', 'plus', 'pro', 'ultra'] as const).map((tier) => {
      const state = makeState({ clods: [makeClod({ tier })] })
      return rule(state, makeInput({ stepSeconds: 1 })).state.clods[0]?.motivation
    })
    const expected = [0.92, 0.936, 0.952, 0.968]
    remaining.forEach((value, index) => expect(value).toBeCloseTo(expected[index] ?? -1))
  })
})
