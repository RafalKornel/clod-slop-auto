import type { Rect } from '../../core'
import type { DrawCommand } from '../draw-command'
import { APARTMENT_COLORS } from './apartment-colors'
import { growRect } from './grow-rect'
import { rectDifference } from './rect-difference'
import { HOUSE, INTERIOR_WALL, OUTER_WALL } from './rooms'

/**
 * The part of the house the office has not reached yet: the house and its outer walls minus
 * `bounds`. The unlocked area keeps its walls: it is grown by the outer wall where it touches
 * the house edge, and by half an interior wall elsewhere.
 */
export function lockedAreas(bounds: Rect): readonly Rect[] {
  const grow = (onHouseEdge: boolean): number => (onHouseEdge ? OUTER_WALL : INTERIOR_WALL / 2)
  const right = bounds.x + bounds.width
  const bottom = bounds.y + bounds.height
  const left = bounds.x - grow(bounds.x <= HOUSE.x)
  const top = bounds.y - grow(bounds.y <= HOUSE.y)
  const grownRight = right + grow(right >= HOUSE.x + HOUSE.width)
  const grownBottom = bottom + grow(bottom >= HOUSE.y + HOUSE.height)
  const unlocked = { x: left, y: top, width: grownRight - left, height: grownBottom - top }
  return rectDifference(growRect(HOUSE, OUTER_WALL), unlocked)
}

/** A dark translucent cover over every locked part of the apartment, so the next rooms are only hinted. */
export function lockedOverlayCommands(bounds: Rect): readonly DrawCommand[] {
  return lockedAreas(bounds).map((area): DrawCommand => ({ kind: 'rect', bounds: area, color: APARTMENT_COLORS.locked }))
}
