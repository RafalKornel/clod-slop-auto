import { describe, expect, it } from 'vitest'
import { nextStage, stageStatus } from './stages'

describe('nextStage', () => {
  it('follows the order and ends at master-race', () => {
    expect(nextStage('it-boots')).toEqual({ kind: 'next', stage: 'it-runs' })
    expect(nextStage('it-performs')).toEqual({
      kind: 'next',
      stage: 'master-race',
    })
    expect(nextStage('master-race')).toEqual({ kind: 'last' })
  })
})

describe('stageStatus', () => {
  const progress = {
    stage: 'it-renders',
    completion: 0.3,
    completedStages: ['it-boots', 'it-runs'],
  } as const

  it('marks done, current and locked stages', () => {
    expect(stageStatus(progress, 'it-boots')).toBe('done')
    expect(stageStatus(progress, 'it-runs')).toBe('done')
    expect(stageStatus(progress, 'it-renders')).toBe('current')
    expect(stageStatus(progress, 'it-performs')).toBe('locked')
  })

  it('shows the last stage as done once finished', () => {
    const finished = {
      stage: 'master-race',
      completion: 1,
      completedStages: [
        'it-boots',
        'it-runs',
        'it-renders',
        'it-performs',
        'master-race',
      ],
    } as const
    expect(stageStatus(finished, 'master-race')).toBe('done')
  })
})
