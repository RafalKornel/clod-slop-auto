import { distance } from '../core'
import type { Rect, Vec2 } from '../core'

/**
 * A pie slice on the player: from the body out to `range`, `arcWidth` wide,
 * starting at `startAngle` and sweeping towards larger angles (`direction` 1)
 * or smaller ones (-1).
 */
export type Sector = {
  readonly origin: Vec2
  readonly startAngle: number
  readonly arcWidth: number
  readonly direction: 1 | -1
  readonly range: number
}

/** A full circle around the player out to `range`, measured from `startAngle` towards larger angles. */
export type Circle = {
  readonly origin: Vec2
  readonly startAngle: number
  readonly range: number
}

/** Points along each side of a rectangle, edges included, when sampling it against a sector. */
const RECT_SAMPLES_PER_SIDE = 9

/**
 * Where the sweep's leading edge first touches a rectangle, as a fraction of the
 * arc (0 at the trailing start, 1 at the far end), or null if the sector never
 * reaches it. Found by sampling a grid of points over the rectangle, so it is
 * exact at the corners and close to exact along the edges. A rectangle that
 * holds the origin is touched at once (0).
 */
export function sweepEntryForRect(sector: Sector, rect: Rect): number | null {
  return earliestOverRect(sector.origin, rect, (point) => pointEntryFraction(sector, point))
}

/**
 * Where a spin's leading edge first touches a rectangle within one turn, as a fraction of the
 * turn (0 at `startAngle`, below 1), or null if the circle never reaches it. Sampled like
 * `sweepEntryForRect`; a rectangle that holds the origin is touched at once (0).
 */
export function spinEntryForRect(circle: Circle, rect: Rect): number | null {
  return earliestOverRect(circle.origin, rect, (point) => pointTurnFraction(circle, point))
}

/** The smallest value `entry` gives over a grid of points on `rect`; 0 if `rect` holds `origin`. */
function earliestOverRect(
  origin: Vec2,
  rect: Rect,
  entry: (point: Vec2) => number | null,
): number | null {
  const inside =
    origin.x >= rect.x &&
    origin.x <= rect.x + rect.width &&
    origin.y >= rect.y &&
    origin.y <= rect.y + rect.height
  if (inside) return 0
  let earliest: number | null = null
  const steps = RECT_SAMPLES_PER_SIDE - 1
  for (let column = 0; column <= steps; column += 1) {
    for (let row = 0; row <= steps; row += 1) {
      const point = {
        x: rect.x + (rect.width * column) / steps,
        y: rect.y + (rect.height * row) / steps,
      }
      const fraction = entry(point)
      if (fraction !== null && (earliest === null || fraction < earliest)) earliest = fraction
    }
  }
  return earliest
}

/** Where the leading edge reaches a point inside the sector's reach, or null if it is out of reach. */
function pointEntryFraction(sector: Sector, point: Vec2): number | null {
  if (distance(sector.origin, point) > sector.range) return null
  const direction = Math.atan2(point.y - sector.origin.y, point.x - sector.origin.x)
  const offset = signedAngle(sector.direction * (direction - sector.startAngle))
  if (offset < 0 || offset > sector.arcWidth) return null
  return offset / sector.arcWidth
}

/** Share of a turn from `startAngle` (towards larger angles) to a point in reach, 0 up to below 1. */
function pointTurnFraction(circle: Circle, point: Vec2): number | null {
  if (distance(circle.origin, point) > circle.range) return null
  const direction = Math.atan2(point.y - circle.origin.y, point.x - circle.origin.x)
  const turn = Math.PI * 2
  const offset = (((direction - circle.startAngle) % turn) + turn) % turn
  return offset / turn
}

/** Wraps an angle into -PI..PI. */
function signedAngle(angle: number): number {
  return Math.atan2(Math.sin(angle), Math.cos(angle))
}
