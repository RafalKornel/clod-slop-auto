import type { Rect } from '../math/rect'
import type { Vec2 } from '../math/vec2'
import type { DeskId } from './ids'

export type Desk = {
  readonly id: DeskId
  /** Solid area that blocks movement. */
  readonly bounds: Rect
  /** Where the Clod assigned to this desk sits. */
  readonly seat: Vec2
}

/**
 * World units are logical pixels at 1x scale (a tile is 32).
 * The origin is top-left, x grows right and y grows down.
 */
export type Office = {
  /** Walkable floor. Everything outside is wall. */
  readonly bounds: Rect
  /** Where visitors appear. */
  readonly entrance: Vec2
  readonly desks: readonly Desk[]
}
