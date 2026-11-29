import type { Entrance, Rect } from '../core'

/**
 * The apartment as the office needs it (docs/art/APARTMENT_PLAN.md). The rooms are the same as
 * the drawn ones in `rendering/apartment/rooms.ts` (`office-rooms.test.ts` keeps them equal).
 */
export const MAP_BOUNDS: Rect = { x: 0, y: 0, width: 600, height: 800 }

/** The rooms an office upgrade opens. The main room and the porch are always open. */
export const UNLOCKABLE_ROOMS = {
  kitchen: { x: 456, y: 224, width: 144, height: 240 },
  upperDeck: { x: 0, y: 112, width: 600, height: 112 },
  bedroom: { x: 0, y: 464, width: 152, height: 240 },
  concreteDeck: { x: 0, y: 0, width: 600, height: 112 },
  serverRoom: { x: 0, y: 224, width: 152, height: 240 },
  toilet: { x: 456, y: 464, width: 144, height: 240 },
} as const

/** The wooden porch below the main room, between its railings. */
export const PORCH_ENTRANCE: Entrance = {
  at: { x: 304, y: 746 },
  area: { x: 200, y: 711, width: 208, height: 71 },
}

/** The upper deck, between the railings and the house wall. */
export const UPPER_DECK_ENTRANCE: Entrance = {
  at: { x: 304, y: 170 },
  area: { x: 16, y: 121, width: 568, height: 96 },
}

/** The upper deck's two top corners, just below the railing, clear of the side railings. */
export const UPPER_DECK_LEFT_SPOT: Entrance = {
  at: { x: 40, y: 153 },
  area: { x: 16, y: 121, width: 64, height: 64 },
}
export const UPPER_DECK_RIGHT_SPOT: Entrance = {
  at: { x: 560, y: 153 },
  area: { x: 520, y: 121, width: 64, height: 64 },
}

/** The boat on the water above the concrete deck, where `rendering` draws it: off the floor. */
export const BOAT_SPOT: Entrance = {
  at: { x: 348, y: -32 },
  area: { x: 300, y: -60, width: 96, height: 56 },
}
