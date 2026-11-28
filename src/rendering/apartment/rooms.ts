import type { SpriteId } from '../../assets'
import type { Rect } from '../../core'

/** A room of Jayson's apartment: decoration only, see docs/art/APARTMENT_PLAN.md. */
export type Room = {
  readonly name: string
  readonly bounds: Rect
  /** A 32x32 floor tile, laid on the world grid and cut at the room edges. */
  readonly floor: SpriteId
}

/** The whole house in world units: every room fits inside. The outer walls sit just outside it. */
export const HOUSE: Rect = { x: 0, y: 0, width: 1120, height: 540 }

/** Thickness of the outer house walls, drawn outside `HOUSE`. */
export const OUTER_WALL = 12

/** Thickness of the interior walls, centred on the shared room edge. */
export const INTERIOR_WALL = 8

/**
 * The rooms, one per office level (the bathroom and den share level 6). Plain one-line entries:
 * `tools/apartment_preview.py` reads this file as text.
 */
export const ROOMS: readonly Room[] = [
  { name: 'living room', floor: 'floor-wood', bounds: { x: 0, y: 0, width: 640, height: 360 } },
  { name: 'kitchen', floor: 'floor-kitchen', bounds: { x: 640, y: 0, width: 160, height: 360 } },
  { name: 'back deck', floor: 'floor-deck', bounds: { x: 0, y: 360, width: 800, height: 90 } },
  { name: 'bedroom', floor: 'floor-carpet', bounds: { x: 800, y: 0, width: 160, height: 450 } },
  { name: 'shed', floor: 'floor-concrete', bounds: { x: 0, y: 450, width: 960, height: 90 } },
  { name: 'bathroom', floor: 'floor-bath', bounds: { x: 960, y: 0, width: 160, height: 192 } },
  { name: 'den', floor: 'floor-wood', bounds: { x: 960, y: 192, width: 160, height: 348 } },
]
