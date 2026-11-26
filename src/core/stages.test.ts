import { describe, expect, it } from 'vitest'
import { nextStage } from './stages'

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
