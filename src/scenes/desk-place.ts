import type { Rect, Vec2 } from '../core'

export const DESK_WIDTH = 48
export const DESK_HEIGHT = 32
/**
 * How far below the desk's bottom edge the seat is. The Clod sits in front of its desk, facing
 * the monitor (a back view): its 32-unit body overlaps the desk's front lip by half its size
 * minus this.
 */
export const SEAT_BELOW_DESK = 8

/** Where a desk sits: the centre x and the top edge of its bounds. */
export type DeskPlace = { readonly centerX: number; readonly top: number }

export function placeBounds(place: DeskPlace): Rect {
  return {
    x: place.centerX - DESK_WIDTH / 2,
    y: place.top,
    width: DESK_WIDTH,
    height: DESK_HEIGHT,
  }
}

/** The centre of the Clod at this desk: centred on it, just below its bottom edge. */
export function placeSeat(place: DeskPlace): Vec2 {
  return { x: place.centerX, y: place.top + DESK_HEIGHT + SEAT_BELOW_DESK }
}
