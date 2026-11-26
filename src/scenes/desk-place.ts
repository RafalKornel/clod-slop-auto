import type { Rect, Vec2 } from '../core'

export const DESK_WIDTH = 48
export const DESK_HEIGHT = 32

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

export function placeSeat(place: DeskPlace): Vec2 {
  return { x: place.centerX, y: place.top + DESK_HEIGHT / 2 }
}
