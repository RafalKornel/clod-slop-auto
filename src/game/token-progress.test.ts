import { describe, expect, it } from 'vitest'
import { PortProgress } from '../core'
import type { GameEvent } from '../core'
import { createProgressStealRule } from './progress-steal'
import {
  TEST_OFFICE_LEVELS,
  makeClod,
  makeDmcaAgent,
  makeInput,
  makeState,
  withoutTickEvents,
} from './testing'
import { createTokenProgressRule, currentTokenProgressRate } from './token-progress'
import { tokenProgressPerSecond } from './token-progress-rate'
import { DEFAULT_GAME_TUNING as tuning } from './tuning'

const rule = createTokenProgressRule(tuning, TEST_OFFICE_LEVELS)
const { tickSeconds, baseShare, maxTokenFactor, stages } = tuning.progress
const { seconds, tokenScale } = stages['it-boots']
/** The first stage's rate with no tokens. */
const base = baseShare / seconds
/** The first stage's rate holding `tokenScale` tokens, which makes the token factor 1. */
const full = 1 / seconds

const fleeing = makeClod({
  activity: { kind: 'fleeing', position: { x: 100, y: 100 }, heading: 0, secondsUntilTurn: 0 },
})

describe('token progress rate', () => {
  it('is the base rate with no tokens', () => {
    expect(tokenProgressPerSecond(makeState(), tuning)).toBeCloseTo(base, 12)
  })

  it("takes the stage's seconds at its token scale", () => {
    expect(tokenProgressPerSecond(makeState({ tokens: tokenScale }), tuning)).toBeCloseTo(full, 12)
  })

  it('grows with the square root of the tokens held', () => {
    const rate = tokenProgressPerSecond(makeState({ tokens: tokenScale / 4 }), tuning)
    expect(rate).toBeCloseTo((baseShare + (1 - baseShare) / 2) / seconds, 12)
  })

  it('caps the token factor', () => {
    const capped = (baseShare + (1 - baseShare) * maxTokenFactor) / seconds
    for (const tokens of [tokenScale * maxTokenFactor ** 2, 1e13]) {
      expect(tokenProgressPerSecond(makeState({ tokens }), tuning)).toBeCloseTo(capped, 12)
    }
  })

  it('uses the values of the current stage', () => {
    const progress = new PortProgress({ stage: 'it-runs', completion: 0, completedStages: ['it-boots'] })
    const runs = stages['it-runs']
    const state = makeState({ progress, tokens: runs.tokenScale })
    expect(tokenProgressPerSecond(state, tuning)).toBeCloseTo(1 / runs.seconds, 12)
  })

  it('does not depend on the number or tiers of the working Clods', () => {
    const many = [makeClod({ tier: 'ultra' }), makeClod({ id: 'clod-2', deskId: 'desk-2' })]
    expect(currentTokenProgressRate(makeState({ clods: many }), tuning)).toBe(
      currentTokenProgressRate(makeState(), tuning),
    )
  })

  it('is 0 with no working Clod or with an agent at the TV', () => {
    expect(currentTokenProgressRate(makeState({ clods: [fleeing] }), tuning)).toBe(0)
    expect(currentTokenProgressRate(makeState({ enemies: [makeDmcaAgent()] }), tuning)).toBe(0)
  })
})

describe('token progress rule', () => {
  it('advances every step and reports once per tick', () => {
    const half = tickSeconds / 2
    const first = rule(makeState(), makeInput({ stepSeconds: half }))
    expect(first.state.progress.completion).toBeCloseTo(base * half, 12)
    expect(first.events).toEqual([])
    const second = rule(first.state, makeInput({ stepSeconds: half }))
    expect(second.events).toMatchObject([{ kind: 'office-progressed', critical: false }])
    expect(second.state.officeTick).toEqual({ seconds: 0, share: 0 })
  })

  it('multiplies a critical tick by the base multiplier', () => {
    const result = rule(makeState(), makeInput({ stepSeconds: tickSeconds, random: () => 0 }))
    const expected = base * tickSeconds * tuning.critical.progress.multiplier
    expect(result.state.progress.completion).toBeCloseTo(expected, 12)
    const [event] = result.events as readonly GameEvent[]
    expect(event).toMatchObject({ kind: 'office-progressed', critical: true })
  })

  it('freezes while no Clod works', () => {
    const state = makeState({ clods: [fleeing], officeTick: { seconds: 0.4, share: 0.001 } })
    expect(rule(state, makeInput({ stepSeconds: 1 })).state).toBe(state)
  })

  it('advances while every DMCA agent is far from the TV, and freezes while one is near', () => {
    const near = makeState({ enemies: [makeDmcaAgent()], officeTick: { seconds: 0.4, share: 0.001 } })
    expect(rule(near, makeInput({ stepSeconds: 1 })).state).toBe(near)
    const far = makeState({ enemies: [makeDmcaAgent({ position: { x: 200, y: 290 } })] })
    expect(rule(far, makeInput({ stepSeconds: 1 })).state.progress.completion).toBeCloseTo(base, 12)
  })

  it('counts a critical bonus towards a milestone it crosses', () => {
    // Just under the 25% milestone: the tick's own share does not reach it, the bonus does.
    const progress = new PortProgress({ stage: 'it-boots', completion: 0.2485, completedStages: [] })
    const state = makeState({ progress })
    const step = { stepSeconds: tickSeconds }
    expect(withoutTickEvents(rule(state, makeInput(step)).events)).toEqual([])
    const critical = rule(state, makeInput({ ...step, random: () => 0 }))
    expect(withoutTickEvents(critical.events)).toEqual([
      { kind: 'milestone-reached', milestoneId: 'recompile-runtime' },
    ])
  })

  it('completes the stage and clears the tick', () => {
    const progress = new PortProgress({ stage: 'it-boots', completion: 0.9999, completedStages: [] })
    const result = rule(makeState({ progress }), makeInput({ stepSeconds: 0.25 }))
    expect(result.state.progress.stage).toBe('it-runs')
    expect(result.state.officeTick).toEqual({ seconds: 0, share: 0 })
  })

  it('has DMCA agents steal from the token rate', () => {
    const progress = new PortProgress({ stage: 'it-boots', completion: 0.5, completedStages: [] })
    const state = makeState({ progress, tokens: tokenScale, enemies: [makeDmcaAgent()] })
    const result = createProgressStealRule(tuning)(state, makeInput({ stepSeconds: 2 }))
    const stolen = tuning.dmca.stealShareByLevel[1] * full * 2
    expect(result.state.progress.completion).toBeCloseTo(0.5 - stolen, 12)
  })
})
