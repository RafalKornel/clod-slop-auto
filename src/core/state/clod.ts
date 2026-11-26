import type { Vec2 } from '../math/vec2'
import type { ClodId, DeskId, TrollId } from './ids'
import type { SubscriptionTier } from './tier'

export type ClodActivity =
  | { readonly kind: 'working' }
  /**
   * Out of motivation: the Clod runs from threats and roams, at its own position
   * instead of its seat. One whip hit sends it back to work.
   */
  | {
      readonly kind: 'fleeing'
      /** Centre of the Clod's body in the office. Starts at the seat. */
      readonly position: Vec2
      /** Radians, 0 points right (+x), growing towards down (+y). */
      readonly heading: number
      /** Seconds until a roaming Clod picks a new heading. At 0 or below, `physics` picks one. */
      readonly secondsUntilTurn: number
    }
  /**
   * Walking back to its seat after a whip hit. Still a whip target, and still
   * hittable while it walks. It works again on arrival.
   */
  | { readonly kind: 'returning'; readonly position: Vec2 }
  | { readonly kind: 'distracted'; readonly trollId: TrollId }
  | { readonly kind: 'rate-limited'; readonly remainingSeconds: number }

/**
 * A Clod has no position of its own unless it is fleeing or returning: it sits at its desk's seat.
 * Use `clodPosition` to read where it is.
 */
export type Clod = {
  readonly id: ClodId
  readonly deskId: DeskId
  readonly tier: SubscriptionTier
  /** From 0 (none) to 1 (full). */
  readonly motivation: number
  readonly activity: ClodActivity
}
