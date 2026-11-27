import { describe, expect, it } from 'vitest'
import { STAGE_ORDER } from './stages'
import { TIER_ORDER, isTierUnlocked, nextTier } from './tiers'
import type { StageId } from './state/progress'

describe('nextTier', () => {
  it('walks free, pro, max, ultra, mythical, agi', () => {
    expect(nextTier('free')).toEqual({ kind: 'upgrade', tier: 'pro' })
    expect(nextTier('pro')).toEqual({ kind: 'upgrade', tier: 'max' })
    expect(nextTier('max')).toEqual({ kind: 'upgrade', tier: 'ultra' })
    expect(nextTier('ultra')).toEqual({ kind: 'upgrade', tier: 'mythical' })
    expect(nextTier('mythical')).toEqual({ kind: 'upgrade', tier: 'agi' })
  })

  it('has nothing after agi', () => {
    expect(nextTier('agi')).toEqual({ kind: 'maxed' })
  })
})

describe('isTierUnlocked', () => {
  const unlockedAt = (stage: StageId) =>
    TIER_ORDER.filter((tier) => isTierUnlocked(tier, stage))

  it('offers only Free in the first stage', () => {
    expect(unlockedAt('it-boots')).toEqual(['free'])
  })

  it('unlocks one more tier as each stage starts', () => {
    expect(unlockedAt('it-runs')).toEqual(['free', 'pro'])
    expect(unlockedAt('it-renders')).toEqual(['free', 'pro', 'max'])
    expect(unlockedAt('it-performs')).toEqual(['free', 'pro', 'max', 'ultra'])
    expect(unlockedAt('native-pc')).toEqual(['free', 'pro', 'max', 'ultra', 'mythical'])
  })

  it('keeps every tier open from the modding stage', () => {
    expect(unlockedAt('modding')).toEqual(TIER_ORDER)
  })

  it('unlocks tiers in order, never skipping one', () => {
    for (const stage of STAGE_ORDER) {
      const tiers = unlockedAt(stage)
      expect(tiers).toEqual(TIER_ORDER.slice(0, tiers.length))
    }
  })
})
