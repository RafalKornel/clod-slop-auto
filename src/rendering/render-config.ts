import type { DmcaLevel, HitBoxSize, ModelKind, ProgressRate, TrollLevel } from '../core'

/** Values the renderer needs from outside (`game` tuning is passed in by `engine`). */
export type RenderConfig = {
  /** Same range the game uses to resolve `interact`, in world units. */
  readonly interactionRange: number
  /** Whip hit rectangles, for the hitbox debug view. */
  readonly hitBoxes: HitBoxes
  /** Whip timings the drawing follows, so the crack spark and charge ring match the game. */
  readonly whip: WhipTimings
  /** Port progress per second, for the pulse of the TV's progress bar. Same rate as the HUD's. */
  readonly progressPerSecond: ProgressRate
}

/** Whip timings from the game tuning. */
export type WhipTimings = {
  /** Lash progress at which the tip snaps (the crack spark). */
  readonly snapProgress: number
  /** Seconds of holding, after the lash, to charge the spin and the long charge, at whip level 0. */
  readonly chargedSeconds: number
  readonly overchargedSeconds: number
  /** Share of those hold times left at each whip level, indexed by level (1 is no change). */
  readonly holdScaleByLevel: readonly number[]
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

/** Debug overlays, decided per frame by the renderer (see `hitbox-flag.ts`). */
export type DebugView = {
  /** Draw the hit rectangles of Clods and enemies, the player's body and the swing's sector. */
  readonly showHitboxes: boolean
}
