import type { Vec2 } from '../math/vec2'

export type Direction = 'up' | 'down' | 'left' | 'right'

export type Motion = 'still' | 'walking'

export type Whip =
  | { readonly kind: 'ready' }
  | {
      readonly kind: 'swinging'
      readonly target: Vec2
      readonly remainingSeconds: number
    }

export type Player = {
  /** Center of the player's circular body. */
  readonly position: Vec2
  readonly radius: number
  readonly facing: Direction
  readonly motion: Motion
  readonly whip: Whip
}
