import { describe, expect, it } from 'vitest'
import type { SubscriptionTier } from '../core'
import { tierBadgeCommands } from './tier-badge'
import { COLORS, LOOK, TIER_COLORS } from './palette'

const TIERS: readonly SubscriptionTier[] = ['free', 'pro', 'max', 'ultra']
const CENTER = { x: 100, y: 50 }

describe('tierBadgeCommands', () => {
  it('draws one bar under the Clod sprite, centred on it', () => {
    expect(tierBadgeCommands('pro', CENTER)).toEqual([
      {
        kind: 'rect',
        bounds: {
          x: CENTER.x - LOOK.tierBadgeWidth / 2,
          y: CENTER.y + LOOK.clodSize / 2 + LOOK.tierBadgeGap,
          width: LOOK.tierBadgeWidth,
          height: LOOK.tierBadgeHeight,
        },
        color: TIER_COLORS.pro,
      },
    ])
  })

  it.each(TIERS)('colours the %s badge with its tier colour', (tier) => {
    expect(tierBadgeCommands(tier, CENTER)).toEqual([
      expect.objectContaining({ kind: 'rect', color: TIER_COLORS[tier] }),
    ])
  })

  it('gives every tier a different colour', () => {
    const colours = new Set(TIERS.map((tier) => TIER_COLORS[tier]))
    expect(colours.size).toBe(TIERS.length)
  })

  it('keeps tier colours apart from the highlight, motivation and enemy visuals', () => {
    const taken = new Set<string>([
      COLORS.highlight,
      COLORS.barHigh,
      COLORS.barMid,
      COLORS.barLow,
      COLORS.enemyBar,
      COLORS.whip,
    ])
    for (const tier of TIERS) expect(taken.has(TIER_COLORS[tier])).toBe(false)
  })
})
