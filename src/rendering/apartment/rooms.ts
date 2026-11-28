import type { SpriteId } from '../../assets'
import type { Rect } from '../../core'

/** A room of Jayson's apartment: decoration only, see docs/art/APARTMENT_PLAN.md. */
export type Room = {
  readonly name: string
  readonly bounds: Rect
  /** A 32x32 floor tile, laid on the world grid and cut at the room edges. */
  readonly floor: SpriteId
}

/** The whole map in world units: every room fits inside. Only the porch does not span its width. */
export const HOUSE: Rect = { x: 0, y: 0, width: 600, height: 800 }

/** The top and bottom of the walled part of the map: the decks lie above, the porch below. */
export const WALLED: { readonly top: number; readonly bottom: number } = { top: 224, bottom: 704 }

/** Thickness of the house's outer walls. */
export const OUTER_WALL = 12

/** Thickness of the interior walls, centred on the shared room edge. */
export const INTERIOR_WALL = 8

/** How far the sand and the water are drawn beyond the map's sides, for wide screens. */
export const SCENERY_REACH = 400

/** The water above the concrete deck. Nobody gets there: it lies outside the map. */
export const WATER: Rect = { x: -400, y: -80, width: 1400, height: 80 }

/**
 * The rooms, top to bottom. Plain one-line entries: `tools/apartment_preview.py` reads this file as
 * text.
 */
export const ROOMS: readonly Room[] = [
  { name: 'concrete deck', floor: 'floor-concrete', bounds: { x: 0, y: 0, width: 600, height: 112 } },
  { name: 'upper deck', floor: 'floor-deck', bounds: { x: 0, y: 112, width: 600, height: 112 } },
  { name: 'server room', floor: 'floor-wood', bounds: { x: 0, y: 224, width: 152, height: 240 } },
  { name: 'main room', floor: 'floor-wood', bounds: { x: 152, y: 224, width: 304, height: 480 } },
  { name: 'kitchen', floor: 'floor-kitchen', bounds: { x: 456, y: 224, width: 144, height: 240 } },
  { name: 'bedroom', floor: 'floor-carpet', bounds: { x: 0, y: 464, width: 152, height: 240 } },
  { name: 'toilet', floor: 'floor-bath', bounds: { x: 456, y: 464, width: 144, height: 240 } },
  { name: 'porch', floor: 'floor-deck', bounds: { x: 192, y: 704, width: 224, height: 96 } },
]
