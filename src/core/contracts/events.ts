import type { MilestoneId } from '../milestones'
import type { ClodId, DeskId, DeskSpotId, TrollId } from '../state/ids'
import type { StageId } from '../state/progress'
import type { SubscriptionTier } from '../state/tier'

export type PurchaseRejection =
  | 'not-enough-tokens'
  /** The player is too far from the thing they tried to use. */
  | 'out-of-range'
  /** Buying a Clod at a desk that already has one. */
  | 'desk-occupied'
  | 'unknown-desk'
  | 'unknown-desk-spot'
  | 'unknown-clod'
  | 'tier-maxed'
  /** The current stage is not finished yet. */
  | 'office-upgrade-locked'
  | 'office-max-level'
  | 'whip-max-level'

/** Something that happened during a step, for sound and visual feedback. */
export type GameEvent =
  /** The whip started a sweep. */
  | { readonly kind: 'whip-cracked'; readonly aimAngle: number }
  | {
      readonly kind: 'clod-whipped'
      readonly clodId: ClodId
      readonly tokensEarned: number
    }
  | { readonly kind: 'clod-started-slacking'; readonly clodId: ClodId }
  | { readonly kind: 'clod-rate-limited'; readonly clodId: ClodId }
  | { readonly kind: 'clod-purchased'; readonly clodId: ClodId }
  | {
      readonly kind: 'desk-purchased'
      readonly deskId: DeskId
      readonly spotId: DeskSpotId
    }
  | {
      readonly kind: 'clod-upgraded'
      readonly clodId: ClodId
      readonly tier: SubscriptionTier
    }
  | { readonly kind: 'office-upgraded'; readonly level: number }
  | { readonly kind: 'whip-upgraded'; readonly level: number }
  | { readonly kind: 'purchase-rejected'; readonly reason: PurchaseRejection }
  | { readonly kind: 'troll-arrived'; readonly trollId: TrollId }
  | {
      readonly kind: 'troll-hit'
      readonly trollId: TrollId
      readonly damage: number
    }
  | { readonly kind: 'troll-defeated'; readonly trollId: TrollId }
  /** A troll left without being defeated (for example, no Clod to spam). */
  | { readonly kind: 'troll-removed'; readonly trollId: TrollId }
  | { readonly kind: 'milestone-reached'; readonly milestoneId: MilestoneId }
  | { readonly kind: 'stage-completed'; readonly stage: StageId }
  | { readonly kind: 'stage-started'; readonly stage: StageId }
