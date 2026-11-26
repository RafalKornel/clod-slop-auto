import type { Rect } from '../math/rect'
import type { Vec2 } from '../math/vec2'
import type { DeskId, DeskSpotId } from './ids'

export type Desk = {
  readonly id: DeskId
  /** Solid area that blocks movement. */
  readonly bounds: Rect
  /** Where the Clod assigned to this desk sits. */
  readonly seat: Vec2
}

/**
 * An empty place where a desk can be bought. Not solid. Buying it removes the
 * spot and adds a `Desk` with the same `bounds` and `seat`.
 */
export type DeskSpot = {
  readonly id: DeskSpotId
  readonly bounds: Rect
  readonly seat: Vec2
}

/** The TV that shows the port progress. Players view it from nearby. */
export type Tv = {
  readonly bounds: Rect
}

/**
 * The Maestro's own desk. It is solid like other desks. Its computer shows the
 * tokens, and the office is upgraded here.
 */
export type MaestroDesk = {
  readonly bounds: Rect
}

/**
 * World units are logical pixels at 1x scale (a tile is 32).
 * The origin is top-left, x grows right and y grows down.
 */
export type Office = {
  /** Starts at 1. Raised by the office upgrade. */
  readonly level: number
  /** Walkable floor. Everything outside is wall. */
  readonly bounds: Rect
  /** Where visitors appear. */
  readonly entrance: Vec2
  readonly desks: readonly Desk[]
  /** Empty desk spots of the current level that can still be bought. */
  readonly deskSpots: readonly DeskSpot[]
  readonly tv: Tv
  readonly maestroDesk: MaestroDesk
}
