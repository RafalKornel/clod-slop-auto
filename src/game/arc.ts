import { distance } from '../core'
import type { Vec2 } from '../core'

/** A pie slice centred on the player: from the body out to `range`, `arcWidth` wide. */
export type Sector = {
  readonly origin: Vec2
  readonly aimAngle: number
  readonly arcWidth: number
  readonly range: number
}

/** Smallest absolute difference between two angles, in 0..PI. */
function angleBetween(a: number, b: number): number {
  const delta = a - b
  return Math.abs(Math.atan2(Math.sin(delta), Math.cos(delta)))
}

/**
 * Whether a circle touches the sector. A circle that holds the origin is
 * always hit (the sector starts at the player's body). Otherwise the circle
 * must be within `range` plus its radius, and its direction within half the
 * arc plus the angle the circle spans as seen from the origin.
 */
export function circleInSector(
  sector: Sector,
  center: Vec2,
  radius: number,
): boolean {
  const gap = distance(sector.origin, center)
  if (gap <= radius) return true
  if (gap > sector.range + radius) return false
  const direction = Math.atan2(center.y - sector.origin.y, center.x - sector.origin.x)
  const spanned = Math.asin(Math.min(1, radius / gap))
  return angleBetween(direction, sector.aimAngle) <= sector.arcWidth / 2 + spanned
}
