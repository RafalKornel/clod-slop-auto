import type { EnemyKind, HitBoxSize, SubscriptionTier } from '../core'

/** Motivation a full bar holds, per tier, in points. The Free value is the regular bar width. */
export type MotivationCapacity = Readonly<Record<SubscriptionTier, number>>

/** Values the renderer needs from outside (`game` tuning is passed in by `engine`). */
export type RenderConfig = {
  /** Same range the game uses to resolve `interact`, in world units. */
  readonly interactionRange: number
  /** Whip hit rectangles, for the hitbox debug view. */
  readonly hitBoxes: HitBoxes
  /** Motivation capacity per tier: sizes the bar over a Clod and the points in its tooltip. */
  readonly motivationCapacity: MotivationCapacity
}

/** Whip hit rectangles of the entities that have one: a Clod (on its seat) and each enemy kind (on its body). */
export type HitBoxes = {
  readonly clod: HitBoxSize
  readonly enemy: Readonly<Record<EnemyKind, HitBoxSize>>
}

/** Debug overlays, decided per frame by the renderer (see `hitbox-flag.ts`). */
export type DebugView = {
  /** Draw the hit rectangles of Clods and enemies, the player's body and the swing's sector. */
  readonly showHitboxes: boolean
}
