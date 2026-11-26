import type { ClodId, DeskId, TrollId } from './ids'
import type { SubscriptionTier } from './tier'

export type ClodActivity =
  | { readonly kind: 'working' }
  | { readonly kind: 'slacking' }
  | { readonly kind: 'distracted'; readonly trollId: TrollId }
  | { readonly kind: 'rate-limited'; readonly remainingSeconds: number }

/** A Clod has no position of its own: it sits at its desk's seat. */
export type Clod = {
  readonly id: ClodId
  readonly deskId: DeskId
  readonly tier: SubscriptionTier
  /** From 0 (none) to 1 (full). */
  readonly motivation: number
  readonly activity: ClodActivity
}
