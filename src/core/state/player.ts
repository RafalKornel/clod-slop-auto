import type { Vec2 } from '../math/vec2'

export type Direction = 'up' | 'down' | 'left' | 'right'

export type Motion = 'still' | 'walking'

/**
 * An arc sweep from the player's body out to `range`, `arcWidth` wide, starting
 * at `startAngle`. The swing points at `aimAngle` (a target or the facing).
 * There is no single target point.
 */
export type Whip =
  | { readonly kind: 'ready' }
  | {
      readonly kind: 'swinging'
      /** Radians, 0 points right (+x), growing towards down (+y). The direction the swing was aimed. */
      readonly aimAngle: number
      /** Where the arc begins (its trailing edge), in radians. Set when the swing starts. */
      readonly startAngle: number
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
  /** Whip upgrades bought so far. 0 is the starting whip. Never negative. */
  readonly whipLevel: number
}
