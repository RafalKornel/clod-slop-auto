import { describe, expect, it } from 'vitest'
import { PortProgress } from '../core'
import { createProgressRule } from './progress'
import { makeClod, makeInput, makeState, TEST_OFFICE_LEVELS, withoutProgressEvents } from './testing'
import { DEFAULT_GAME_TUNING } from './tuning'

const rule = createProgressRule(DEFAULT_GAME_TUNING, TEST_OFFICE_LEVELS)
const perSecond = DEFAULT_GAME_TUNING.progress.perWorkingClodPerSecond

describe('progress rule', () => {
  it('advances with each working Clod', () => {
    const state = makeState({
      clods: [makeClod(), makeClod({ id: 'clod-2', deskId: 'desk-2' })],
    })
    const result = rule(state, makeInput({ stepSeconds: 1 }))
    expect(result.state.progress.completion).toBeCloseTo(2 * perSecond)
  })

  it('reports each working Clod\'s own share of the stage', () => {
    const state = makeState({
      clods: [makeClod({ tier: 'plus' }), makeClod({ id: 'clod-2', deskId: 'desk-2' })],
    })
    const { events } = rule(state, makeInput({ stepSeconds: 1 }))
    expect(events).toEqual([
      { kind: 'clod-progressed', clodId: 'clod-1', share: 1.5 * perSecond },
      { kind: 'clod-progressed', clodId: 'clod-2', share: perSecond },
    ])
  })

  it('does not advance for fleeing or rate-limited Clods', () => {
    const state = makeState({
      clods: [
        makeClod({ activity: { kind: 'fleeing', position: { x: 100, y: 100 }, heading: 0, secondsUntilTurn: 0 } }),
        makeClod({
          id: 'clod-2',
          deskId: 'desk-2',
          activity: { kind: 'rate-limited', remainingSeconds: 1, position: null },
        }),
      ],
    })
    expect(rule(state, makeInput({ stepSeconds: 1 })).state.progress.completion).toBe(0)
  })

  it('reports a milestone when it is crossed, once', () => {
    const state = makeState({ progress: new PortProgress({ stage: 'it-boots', completion: 0.249, completedStages: [] }) })
    const result = rule(state, makeInput({ stepSeconds: 1 }))
    expect(withoutProgressEvents(result.events)).toEqual([
      { kind: 'milestone-reached', milestoneId: 'recompile-runtime' },
    ])
    expect(withoutProgressEvents(rule(result.state, makeInput({ stepSeconds: 1 })).events)).toEqual([])
  })

  it('completes the stage at 1 and starts the next (see stages.test.ts)', () => {
    const state = makeState({ progress: new PortProgress({ stage: 'it-boots', completion: 0.999, completedStages: [] }) })
    const result = rule(state, makeInput({ stepSeconds: 1 }))
    expect(result.state.progress).toEqual({
      stage: 'it-runs',
      completion: 0,
      completedStages: ['it-boots'],
    })
    expect(withoutProgressEvents(result.events).map((event) => event.kind)).toEqual([
      'milestone-reached',
      'stage-completed',
      'stage-started',
    ])
  })

  it('reports several milestones crossed in one step', () => {
    const state = makeState({ progress: new PortProgress({ stage: 'it-boots', completion: 0.2, completedStages: [] }) })
    const result = rule(state, makeInput({ stepSeconds: 100 }))
    expect(withoutProgressEvents(result.events)).toEqual([
      { kind: 'milestone-reached', milestoneId: 'recompile-runtime' },
      { kind: 'milestone-reached', milestoneId: 'black-screen' },
    ])
  })

  it('advances faster for better tiers, adding up each working Clod', () => {
    const progressFor = (tier: 'free' | 'plus' | 'pro' | 'ultra'): number =>
      rule(makeState({ clods: [makeClod({ tier })] }), makeInput({ stepSeconds: 1 })).state.progress
        .completion
    expect(progressFor('free')).toBeCloseTo(perSecond)
    expect(progressFor('plus')).toBeCloseTo(1.5 * perSecond)
    expect(progressFor('pro')).toBeCloseTo(2.25 * perSecond)
    expect(progressFor('ultra')).toBeCloseTo(3.5 * perSecond)
    const mixed = makeState({
      clods: [makeClod({ tier: 'plus' }), makeClod({ id: 'clod-2', deskId: 'desk-2', tier: 'pro' })],
    })
    expect(rule(mixed, makeInput({ stepSeconds: 1 })).state.progress.completion).toBeCloseTo(
      3.75 * perSecond,
    )
  })
})
