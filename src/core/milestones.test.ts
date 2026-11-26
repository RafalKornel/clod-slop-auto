import { describe, expect, it } from 'vitest'
import { STAGE_MILESTONES, nextMilestone } from './milestones'

describe('STAGE_MILESTONES', () => {
  it('is ordered and ends at full completion', () => {
    const thresholds = STAGE_MILESTONES['it-boots'].map((m) => m.reachedAt)
    expect(thresholds).toEqual([...thresholds].sort((a, b) => a - b))
    expect(thresholds.at(-1)).toBe(1)
  })
})

describe('nextMilestone', () => {
  it('starts at the first milestone', () => {
    expect(nextMilestone('it-boots', 0)).toMatchObject({
      kind: 'pending',
      milestone: { id: 'recompile-runtime' },
    })
  })

  it('moves on once a threshold is reached', () => {
    expect(nextMilestone('it-boots', 0.25)).toMatchObject({
      kind: 'pending',
      milestone: { id: 'black-screen' },
    })
  })

  it('reports when the stage is complete', () => {
    expect(nextMilestone('it-boots', 1)).toEqual({ kind: 'all-reached' })
  })
})
