import type { SubscriptionTier, Vec2 } from '../core'
import type { DrawCommand } from './draw-command'
import { LOOK, TIER_COLORS } from './palette'

/** A small colour bar just under a Clod's sprite, showing its subscription tier. */
export function tierBadgeCommands(tier: SubscriptionTier, clodCenter: Vec2): readonly DrawCommand[] {
  const top = clodCenter.y + LOOK.clodSize / 2 + LOOK.tierBadgeGap
  return [
    {
      kind: 'rect',
      bounds: {
        x: clodCenter.x - LOOK.tierBadgeWidth / 2,
        y: top,
        width: LOOK.tierBadgeWidth,
        height: LOOK.tierBadgeHeight,
      },
      color: TIER_COLORS[tier],
    },
  ]
}
