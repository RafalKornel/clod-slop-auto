import { describe, expect, it } from 'vitest'
import { nextStage } from './stages'

describe('nextStage', () => {
  it('follows the order and ends at modding', () => {
    expect(nextStage('it-boots')).toEqual({ kind: 'next', stage: 'it-runs' })
    expect(nextStage('it-performs')).toEqual({ kind: 'next', stage: 'native-pc' })
    expect(nextStage('native-pc')).toEqual({ kind: 'next', stage: 'modding' })
    expect(nextStage('modding')).toEqual({ kind: 'last' })
  })
})
