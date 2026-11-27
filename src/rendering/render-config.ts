import type { DmcaLevel, HitBoxSize, ModelKind, SubscriptionTier, TrollLevel, Vec2 } from '../core'

/** Motivation a full bar holds, per tier, in points. The Free value is the regular bar width. */
export type MotivationCapacity = Readonly<Record<SubscriptionTier, number>>

/** Most subagents of each model one Clod can have alive. */
export type ModelLimits = Readonly<Record<ModelKind, number>>

/** The subagent limits of a Clod, per tier. */
export type SubagentLimits = Readonly<Record<SubscriptionTier, ModelLimits>>

/** Values the renderer needs from outside (`game` tuning is passed in by `engine`). */
export type RenderConfig = {
  /** Same range the game uses to resolve `interact`, in world units. */
  readonly interactionRange: number
  /** Whip hit rectangles, for the hitbox debug view. */
  readonly hitBoxes: HitBoxes
  /** Motivation capacity per tier: sizes the bar over a Clod and the points in its tooltip. */
  readonly motivationCapacity: MotivationCapacity
  /** Subagent limits per tier, for the Clod tooltip. */
  readonly subagentLimits: SubagentLimits
  /** Whether `subagentLimits` caps the alive subagents; the tooltip then shows the maximum. */
  readonly subagentsLimited: boolean
  /** Whip timings the drawing follows, so the crack spark and charge ring match the game. */
  readonly whip: WhipTimings
}

/** Whip timings from the game tuning. */
export type WhipTimings = {
  /** Lash progress at which the tip snaps (the crack spark). */
  readonly snapProgress: number
  /** Seconds of holding, after the lash, to charge the spin and the long charge. */
  readonly chargedSeconds: number
  readonly overchargedSeconds: number
  /** Whip level from which the long charge can be reached. */
  readonly overchargeUnlockLevel: number
}

/**
 * Whip hit rectangles of the entities that have one: a Clod (on its seat), and each enemy
 * and subagent (on its body). A troll's and a DMCA agent's rectangle depends on its level, a subagent's on its model.
 */
export type HitBoxes = {
  readonly clod: HitBoxSize
  readonly subagent: Readonly<Record<ModelKind, HitBoxSize>>
  readonly enemy: {
    readonly troll: Readonly<Record<TrollLevel, HitBoxSize>>
    readonly dmcaAgent: Readonly<Record<DmcaLevel, HitBoxSize>>
  }
}

/** The point in the world the mouse is over, if it is over the canvas. */
export type Hover = { readonly kind: 'none' } | { readonly kind: 'at'; readonly point: Vec2 }

/** Debug overlays, decided per frame by the renderer (see `hitbox-flag.ts`). */
export type DebugView = {
  /** Draw the hit rectangles of Clods and enemies, the player's body and the swing's sector. */
  readonly showHitboxes: boolean
}
