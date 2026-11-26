import { clamp, distance } from '../core'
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
  return Math.abs(signedAngle(a - b))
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

/**
 * Where the sweep's leading edge first touches a circle, as a fraction of the
 * arc: 0 at the trailing start, 1 at the far end. A circle that holds the
 * origin is touched at once (0). Clamped to 0..1, so a circle just past an
 * edge is touched when the edge reaches that edge. Only meaningful for a
 * circle that `circleInSector` accepts.
 */
export function sweepEntryFraction(
  sector: Sector,
  center: Vec2,
  radius: number,
): number {
  const gap = distance(sector.origin, center)
  if (gap <= radius) return 0
  const direction = Math.atan2(center.y - sector.origin.y, center.x - sector.origin.x)
  const spanned = Math.asin(Math.min(1, radius / gap))
  const offset = signedAngle(direction - sector.aimAngle) + sector.arcWidth / 2 - spanned
  return clamp(offset / sector.arcWidth, 0, 1)
}

/** Wraps an angle into -PI..PI. */
function signedAngle(angle: number): number {
  return Math.atan2(Math.sin(angle), Math.cos(angle))
}
