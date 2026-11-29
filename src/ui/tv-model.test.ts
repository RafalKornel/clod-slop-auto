import { describe, expect, it } from 'vitest'
import { PortProgress, STAGE_ORDER } from '../core'
import { makeState } from './test-state'
import { deriveTv } from './tv-model'

describe('deriveTv', () => {
  it('names the current phase', () => {
    const progress = new PortProgress({
      stage: 'it-renders',
      completion: 0.5,
      completedStages: ['it-boots', 'it-runs'],
    })
    expect(deriveTv(makeState('tv', { progress })).currentLabel).toBe('It renders')
  })

  it('names the milestone being worked towards, moving on once it is reached', () => {
    const at = (completion: number) =>
      deriveTv(
        makeState('tv', {
          progress: new PortProgress({ stage: 'native-pc', completion, completedStages: [] }),
        }),
      ).subStageLabel
    expect(at(0)).toBe('4K')
    expect(at(0.25)).toBe('120 FPS')
    expect(at(0.5)).toBe('Ray tracing')
  })

  it('says complete once the last milestone is reached', () => {
    const progress = new PortProgress({
      stage: 'modding',
      completion: 1,
      completedStages: STAGE_ORDER,
    })
    expect(deriveTv(makeState('tv', { progress })).subStageLabel).toBe('Complete')
  })

  it('reports completion and which milestones are reached', () => {
    const tv = deriveTv(makeState('tv', {}))
    expect(tv.completion).toBeCloseTo(0.3)
    expect(tv.percentLabel).toBe('30%')
    expect(tv.milestones).toHaveLength(4)
    const reached = tv.milestones.map((m) => m.reached)
    expect(reached[0]).toBe(true)
    expect(reached[3]).toBe(false)
  })
})
