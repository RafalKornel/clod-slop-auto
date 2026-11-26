import type { Vec2 } from '../math/vec2'

export type Direction = 'up' | 'down' | 'left' | 'right'

export type Motion = 'still' | 'walking'

/**
 * An arc sweep from the player's body out to `range`, centred on `aimAngle`
 * and `arcWidth` wide. There is no single target point.
 */
export type Whip =
  | { readonly kind: 'ready' }
  | {
      readonly kind: 'swinging'
      /** Radians, 0 points right (+x), growing towards down (+y). */
      readonly aimAngle: number
      /** Full width of the arc in radians. */
      readonly arcWidth: number
      /** World units from the player's centre. */
      readonly range: number
      /** From 0 (start of the swing) to 1 (end). Back to `ready` after 1. */
      readonly progress: number
    }

export type Player = {
  /** Center of the player's circular body. */
  readonly position: Vec2
  readonly radius: number
  readonly facing: Direction
  readonly motion: Motion
  readonly whip: Whip
}
