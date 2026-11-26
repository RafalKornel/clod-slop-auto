import type { EnemyKind, HitBoxSize } from '../core'

/** Values the renderer needs from outside (`game` tuning is passed in by `engine`). */
export type RenderConfig = {
  /** Same range the game uses to resolve `interact`, in world units. */
  readonly interactionRange: number
  /** Whip hit rectangles, for the hitbox debug view. */
  readonly hitBoxes: HitBoxes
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
