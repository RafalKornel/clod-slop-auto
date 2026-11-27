import { describe, expect, it } from 'vitest'
import { PortProgress, type PortProgressData } from './progress'

const data: PortProgressData = {
  stage: 'it-renders',
  completion: 0.3,
  completedStages: ['it-boots', 'it-runs'],
}

const firstStage: PortProgressData = {
  stage: 'it-boots',
  completion: 0.4,
  completedStages: [],
}

describe('PortProgress', () => {
  it('keeps the data it is built from', () => {
    const progress = new PortProgress(data)
    expect(progress).toMatchObject(data)
  })

  describe('isCurrentStageDone', () => {
    it('is false while the current stage is not in the completed list', () => {
      expect(new PortProgress(data).isCurrentStageDone).toBe(false)
    })

    it('is true once the current stage is in the completed list', () => {
      const finished = new PortProgress({ ...data, completedStages: ['it-boots', 'it-runs', 'it-renders'] })
      expect(finished.isCurrentStageDone).toBe(true)
    })
  })

  describe('stageStatus', () => {
    const progress = new PortProgress(data)

    it('marks done, current and locked stages', () => {
      expect(progress.stageStatus('it-boots')).toBe('done')
      expect(progress.stageStatus('it-runs')).toBe('done')
      expect(progress.stageStatus('it-renders')).toBe('current')
      expect(progress.stageStatus('it-performs')).toBe('locked')
    })

    it('shows the last stage as done once finished', () => {
      const finished = new PortProgress({
        stage: 'modding',
        completion: 1,
        completedStages: [
          'it-boots',
          'it-runs',
          'it-renders',
          'it-performs',
          'native-pc',
          'modding',
        ],
      })
      expect(finished.stageStatus('modding')).toBe('done')
    })
  })

  describe('withCompletion', () => {
    it('moves the current stage to the given completion and keeps the rest', () => {
      const moved = new PortProgress(data).withCompletion(0.75)
      expect(moved).toEqual({ ...data, completion: 0.75 })
      expect(moved).toBeInstanceOf(PortProgress)
    })
  })

  describe('completeStage', () => {
    it('starts the next stage at 0 and records the finished one', () => {
      const completed = new PortProgress(firstStage).completeStage({ kind: 'next', stage: 'it-runs' })
      expect(completed).toEqual({
        stage: 'it-runs',
        completion: 0,
        completedStages: ['it-boots'],
      })
    })

    it('keeps the last stage at 1 completion once it is finished', () => {
      const last = new PortProgress({
        stage: 'modding',
        completion: 0.999,
        completedStages: ['it-boots', 'it-runs', 'it-renders', 'it-performs', 'native-pc'],
      })
      expect(last.completeStage({ kind: 'last' })).toEqual({
        stage: 'modding',
        completion: 1,
        completedStages: ['it-boots', 'it-runs', 'it-renders', 'it-performs', 'native-pc', 'modding'],
      })
    })

    it('does not change the progress it is called on', () => {
      const progress = new PortProgress(firstStage)
      progress.completeStage({ kind: 'next', stage: 'it-runs' })
      expect(progress).toEqual(firstStage)
    })
  })
})
