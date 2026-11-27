import { describe, expect, it } from 'vitest'
import { STAGE_MILESTONES, nextMilestone, reachedMilestoneCount } from './milestones'
import { STAGE_ORDER } from './stages'
import { PortProgress, type PortProgressData } from './state/progress'

describe('STAGE_MILESTONES', () => {
  it.each(STAGE_ORDER)('%s is ordered and ends at full completion', (stage) => {
    const thresholds = STAGE_MILESTONES[stage].map((m) => m.reachedAt)
    expect(thresholds).toEqual([...thresholds].sort((a, b) => a - b))
    expect(thresholds.at(-1)).toBe(1)
  })

  it('has four milestones per stage with unique ids', () => {
    const ids = STAGE_ORDER.flatMap((stage) =>
      STAGE_MILESTONES[stage].map((m) => m.id),
    )
    expect(ids).toHaveLength(20)
    expect(new Set(ids).size).toBe(20)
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

  it('works in later stages', () => {
    expect(nextMilestone('it-performs', 0.5)).toMatchObject({
      kind: 'pending',
      milestone: { id: 'fps-60' },
    })
  })

  it('reports when the stage is complete', () => {
    expect(nextMilestone('it-boots', 1)).toEqual({ kind: 'all-reached' })
  })
})

describe('reachedMilestoneCount', () => {
  const count = (data: PortProgressData) => reachedMilestoneCount(new PortProgress(data))

  it('is 0 at the start', () => {
    expect(count({ stage: 'it-boots', completion: 0, completedStages: [] })).toBe(0)
  })

  it('counts a milestone from its threshold on', () => {
    expect(count({ stage: 'it-boots', completion: 0.24, completedStages: [] })).toBe(0)
    expect(count({ stage: 'it-boots', completion: 0.25, completedStages: [] })).toBe(1)
  })

  it('adds the current stage to the completed ones', () => {
    expect(
      count({ stage: 'it-renders', completion: 0.5, completedStages: ['it-boots', 'it-runs'] }),
    ).toBe(10)
  })

  it('counts the last stage once when it is both current and completed', () => {
    expect(
      count({ stage: 'master-race', completion: 1, completedStages: STAGE_ORDER }),
    ).toBe(20)
  })
})
