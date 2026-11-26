import type { MilestoneId } from '../milestones'
import type { Vec2 } from '../math/vec2'
import type { ClodId, TrollId } from '../state/ids'
import type { StageId } from '../state/progress'

export type PurchaseRejection = 'not-enough-tokens' | 'no-free-desk'

/** Something that happened during a step, for sound and visual feedback. */
export type GameEvent =
  | { readonly kind: 'whip-cracked'; readonly target: Vec2 }
  | {
      readonly kind: 'clod-whipped'
      readonly clodId: ClodId
      readonly tokensEarned: number
    }
  | { readonly kind: 'clod-started-slacking'; readonly clodId: ClodId }
  | { readonly kind: 'clod-rate-limited'; readonly clodId: ClodId }
  | { readonly kind: 'clod-purchased'; readonly clodId: ClodId }
  | { readonly kind: 'purchase-rejected'; readonly reason: PurchaseRejection }
  | { readonly kind: 'troll-arrived'; readonly trollId: TrollId }
  | { readonly kind: 'troll-removed'; readonly trollId: TrollId }
  | { readonly kind: 'milestone-reached'; readonly milestoneId: MilestoneId }
  | { readonly kind: 'stage-completed'; readonly stage: StageId }
