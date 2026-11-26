import { describe, expect, it } from 'vitest'
import { createProgressRule } from './progress'
import { makeClod, makeInput, makeState } from './testing'
import { DEFAULT_GAME_TUNING } from './tuning'

const rule = createProgressRule(DEFAULT_GAME_TUNING)
const perSecond = DEFAULT_GAME_TUNING.progress.perWorkingClodPerSecond

describe('progress rule', () => {
  it('advances with each working Clod', () => {
    const state = makeState({
      clods: [makeClod(), makeClod({ id: 'clod-2', deskId: 'desk-2' })],
    })
    const result = rule(state, makeInput({ stepSeconds: 1 }))
    expect(result.state.progress.completion).toBeCloseTo(2 * perSecond)
  })

  it('does not advance for slacking or rate-limited Clods', () => {
    const state = makeState({
      clods: [
        makeClod({ activity: { kind: 'slacking' } }),
        makeClod({
          id: 'clod-2',
          deskId: 'desk-2',
          activity: { kind: 'rate-limited', remainingSeconds: 1 },
        }),
      ],
    })
    expect(rule(state, makeInput({ stepSeconds: 1 })).state.progress.completion).toBe(0)
  })

  it('reports a milestone when it is crossed, once', () => {
    const state = makeState({ progress: { stage: 'it-boots', completion: 0.249, completedStages: [] } })
    const result = rule(state, makeInput({ stepSeconds: 1 }))
    expect(result.events).toEqual([
      { kind: 'milestone-reached', milestoneId: 'recompile-runtime' },
    ])
    expect(rule(result.state, makeInput({ stepSeconds: 1 })).events).toEqual([])
  })

  it('completes the stage at 1, clamps and stops', () => {
    const state = makeState({ progress: { stage: 'it-boots', completion: 0.999, completedStages: [] } })
    const result = rule(state, makeInput({ stepSeconds: 1 }))
    expect(result.state.progress.completion).toBe(1)
    expect(result.state.progress.completedStages).toEqual(['it-boots'])
    expect(result.events).toEqual([
      { kind: 'milestone-reached', milestoneId: 'boot-menu' },
      { kind: 'stage-completed', stage: 'it-boots' },
    ])
    expect(rule(result.state, makeInput({ stepSeconds: 1 })).events).toEqual([])
  })

  it('reports several milestones crossed in one step', () => {
    const state = makeState({ progress: { stage: 'it-boots', completion: 0.2, completedStages: [] } })
    const result = rule(state, makeInput({ stepSeconds: 100 }))
    expect(result.events).toEqual([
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
