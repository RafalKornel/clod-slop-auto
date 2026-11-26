import type { Vec2 } from '../math/vec2'

export type WhipAim =
  | { readonly kind: 'facing' }
  | { readonly kind: 'point'; readonly target: Vec2 }

/** What the player wants to do during one simulation step. */
export type GameAction =
  /** Applies to one step only. No move action means standing still. */
  | { readonly kind: 'move'; readonly direction: Vec2 }
  | { readonly kind: 'whip'; readonly aim: WhipAim }
  | { readonly kind: 'buy-clod' }
