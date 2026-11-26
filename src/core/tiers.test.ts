import { describe, expect, it } from 'vitest'
import { nextTier } from './tiers'

describe('nextTier', () => {
  it('walks free, plus, pro, ultra', () => {
    expect(nextTier('free')).toEqual({ kind: 'upgrade', tier: 'plus' })
    expect(nextTier('plus')).toEqual({ kind: 'upgrade', tier: 'pro' })
    expect(nextTier('pro')).toEqual({ kind: 'upgrade', tier: 'ultra' })
  })

  it('has nothing after ultra', () => {
    expect(nextTier('ultra')).toEqual({ kind: 'maxed' })
  })
})
