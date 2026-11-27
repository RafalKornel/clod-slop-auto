import { describe, expect, it } from 'vitest'
import { Office } from '../core'
import type { GameState } from '../core'
import { createTokenIncomeRule, splitTokenIncome } from './token-income'
import { makeClod, makeInput, makePlayer, makeState, makeSubagent } from './testing'
import { DEFAULT_GAME_TUNING } from './tuning'

const rule = createTokenIncomeRule(DEFAULT_GAME_TUNING)
const STEP = 1 / 60

/** Runs `steps` simulation steps of the income rule alone. */
function run(state: GameState, steps: number, stepSeconds = STEP): GameState {
  let current = state
  for (let i = 0; i < steps; i += 1) {
    current = rule(current, makeInput({ stepSeconds })).state
  }
  return current
}

describe('splitTokenIncome', () => {
  it('keeps a fraction below one token and pays nothing yet', () => {
    expect(splitTokenIncome(0, 0.5)).toEqual({ whole: 0, remainder: 0.5 })
  })

  it('pays whole tokens and carries the rest', () => {
    expect(splitTokenIncome(0.75, 0.5)).toEqual({ whole: 1, remainder: 0.25 })
    expect(splitTokenIncome(0, 2.5)).toEqual({ whole: 2, remainder: 0.5 })
  })

  it('pays a whole token despite float error just below it', () => {
    const { whole, remainder } = splitTokenIncome(0, 1 - 1e-12)
    expect(whole).toBe(1)
    expect(remainder).toBe(0)
  })
})

describe('createTokenIncomeRule', () => {
  it('pays one free Clod five tokens after exactly 1 second of steps', () => {
    const steps = 1 / STEP
    expect(steps).toBe(60)
    expect(run(makeState({ clods: [makeClod()] }), steps - 1).tokens).toBe(4)
    expect(run(makeState({ clods: [makeClod()] }), steps).tokens).toBe(5)
  })

  it('keeps paying whole tokens over a long run without drift', () => {
    const state = run(makeState({ clods: [makeClod()] }), 60 * 60)
    expect(state.tokens).toBe(300)
    expect(Number.isInteger(state.tokens)).toBe(true)
  })

  it('pays each tier at its own rate', () => {
    const clods = [
      makeClod({ id: 'clod-1', tier: 'free' }),
      makeClod({ id: 'clod-2', tier: 'pro' }),
      makeClod({ id: 'clod-3', tier: 'max' }),
      makeClod({ id: 'clod-4', tier: 'ultra' }),
    ]
    // 5 + 800 + 6400 + 64000 tokens per second, for 1 second.
    expect(run(makeState({ clods }), 60).tokens).toBe(71205)
  })

  it('multiplies by the whip level only, and pays whole tokens up to 1e13', () => {
    const base = makeState({ clods: [makeClod({ tier: 'ultra' })], player: makePlayer({ whipLevel: 4 }) })
    const state = base
      .withOffice(new Office({ ...base.office, level: 6 }))
      .earn(1e13)
    // 64000 * 81 a second.
    const earned = run(state, 60).tokens - 1e13
    expect(earned).toBe(5_184_000)
  })

  it('multiplies a Clod subagents income by the Clod tier bonus multiplier', () => {
    const owner = makeClod({ id: 'clod-1', tier: 'pro', deskId: 'desk-1' })
    const subagent = makeSubagent({ ownerId: 'clod-1', model: 'opus' })
    // Pro: 800 for the Clod, plus opus at 3 a second times the Pro bonus of 40.
    const state = makeState({ clods: [owner], subagents: [subagent] })
    expect(rule(state, makeInput({ stepSeconds: 1 })).events).toEqual([
      { kind: 'clod-income', clodId: 'clod-1', tokens: 800 + 3 * 40, seconds: 1 },
    ])
  })

  it('pays only working Clods', () => {
    const clods = [
      makeClod({ id: 'clod-1', activity: { kind: 'fleeing', position: { x: 0, y: 0 }, heading: 0, secondsUntilTurn: 0 } }),
      makeClod({ id: 'clod-2', activity: { kind: 'returning', position: { x: 0, y: 0 } } }),
      makeClod({ id: 'clod-3', activity: { kind: 'rate-limited', remainingSeconds: 1, position: null } }),
    ]
    const state = run(makeState({ clods }), 60 * 10)
    expect(state.tokens).toBe(0)
    expect(state.tokenRemainder).toBe(0)
  })

  it('carries the fraction between steps and keeps it when a step earns nothing', () => {
    const working = makeState({ clods: [makeClod()] })
    const half = run(working, 30)
    expect(half.tokens).toBe(2)
    expect(half.tokenRemainder).toBeCloseTo(0.5, 9)
    const idle = rule(half.withClods([makeClod({ activity: { kind: 'returning', position: { x: 0, y: 0 } } })]), makeInput())
    expect(idle.state.tokenRemainder).toBeCloseTo(0.5, 9)
    expect(idle.state.tokens).toBe(2)
  })

  it('emits one clod-income event per working Clod with its own fractional share', () => {
    const clods = [
      makeClod({ id: 'clod-1', tier: 'free' }),
      makeClod({ id: 'clod-2', tier: 'ultra' }),
      makeClod({ id: 'clod-3', activity: { kind: 'returning', position: { x: 0, y: 0 } } }),
    ]
    const result = rule(makeState({ clods }), makeInput({ stepSeconds: 0.5 }))
    expect(result.events).toEqual([
      { kind: 'clod-income', clodId: 'clod-1', tokens: 2.5, seconds: 0.5 },
      { kind: 'clod-income', clodId: 'clod-2', tokens: 32000, seconds: 0.5 },
    ])
  })

  it('emits no income events when no Clod works', () => {
    const idle = makeClod({ activity: { kind: 'returning', position: { x: 0, y: 0 } } })
    expect(rule(makeState({ clods: [idle] }), makeInput()).events).toEqual([])
  })

  it('keeps the income event share out of the payment', () => {
    const state = makeState({ clods: [makeClod()] })
    const result = rule(state, makeInput({ stepSeconds: 0.5 }))
    expect(result.events).toEqual([{ kind: 'clod-income', clodId: 'clod-1', tokens: 2.5, seconds: 0.5 }])
    expect(result.state.tokens).toBe(2)
    expect(result.state.tokenRemainder).toBeCloseTo(0.5, 9)
  })

  it('does not mutate its input', () => {
    const state = makeState({ clods: [makeClod()] })
    run(state, 10)
    expect(state.tokens).toBe(0)
    expect(state.tokenRemainder).toBe(0)
  })
})

describe('subagent income', () => {
  const subagents = [
    makeSubagent({ id: 'subagent-1', model: 'sonnet' }),
    makeSubagent({ id: 'subagent-2', model: 'opus' }),
  ]

  it('adds the subagents\' income into their Clod\'s single event', () => {
    const clods = [makeClod(), makeClod({ id: 'clod-2', deskId: 'desk-2' })]
    const result = rule(makeState({ clods, subagents }), makeInput({ stepSeconds: 0.5 }))
    expect(result.events).toEqual([
      { kind: 'clod-income', clodId: 'clod-1', tokens: 4.5, seconds: 0.5 },
      { kind: 'clod-income', clodId: 'clod-2', tokens: 2.5, seconds: 0.5 },
    ])
    expect(result.state.tokens).toBe(7)
  })

  it('multiplies it by the passive frenzy multiplier', () => {
    const clods = [makeClod({ frenzy: { kind: 'frenzied', remainingSeconds: 6 } })]
    const result = rule(makeState({ clods, subagents }), makeInput({ stepSeconds: 1 }))
    expect(result.state.tokens).toBe(9 * DEFAULT_GAME_TUNING.frenzy.passiveMultiplier)
  })

  it('earns nothing while the Clod is not working', () => {
    const clods = [makeClod({ activity: { kind: 'returning', position: { x: 0, y: 0 } } })]
    const state = makeState({ clods, subagents })
    expect(rule(state, makeInput({ stepSeconds: 1 }))).toEqual({ state, events: [] })
  })
})
