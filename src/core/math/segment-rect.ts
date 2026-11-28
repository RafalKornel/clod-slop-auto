import { closestPointInRect, type Rect } from './rect'
import { distance, type Vec2 } from './vec2'

/**
 * Whether the segment from `from` to `to` passes through the inside of `rect`. A segment that only
 * runs along an edge or touches a corner does not.
 */
export function segmentCrossesRect(from: Vec2, to: Vec2, rect: Rect): boolean {
  const x = slab(from.x, to.x - from.x, rect.x, rect.x + rect.width, 0, 1)
  if (x === null) return false
  const y = slab(from.y, to.y - from.y, rect.y, rect.y + rect.height, x.enter, x.leave)
  return y !== null && y.enter < y.leave
}

/** A part of the segment, as fractions of its length. */
type Span = { readonly enter: number; readonly leave: number }

/**
 * The part of the span `enter`..`leave` where the moving coordinate (`start` + t * `delta`) is
 * strictly between `low` and `high`, or null when there is none.
 */
function slab(start: number, delta: number, low: number, high: number, enter: number, leave: number): Span | null {
  if (delta === 0) return start <= low || start >= high ? null : { enter, leave }
  const a = (low - start) / delta
  const b = (high - start) / delta
  return { enter: Math.max(enter, Math.min(a, b)), leave: Math.min(leave, Math.max(a, b)) }
}

/** Distance from `point` to the nearest point of the segment from `from` to `to`. */
function pointToSegment(point: Vec2, from: Vec2, to: Vec2): number {
  const dx = to.x - from.x
  const dy = to.y - from.y
  const lengthSquared = dx * dx + dy * dy
  if (lengthSquared === 0) return distance(point, from)
  const t = Math.max(0, Math.min(1, ((point.x - from.x) * dx + (point.y - from.y) * dy) / lengthSquared))
  return distance(point, { x: from.x + dx * t, y: from.y + dy * t })
}

/**
 * The shortest distance between the segment from `from` to `to` and `rect` (0 when the segment
 * passes through it). A circle swept along the segment touches the rectangle exactly when this is
 * less than its radius: rounded at the corners, unlike a rectangle grown by the radius.
 */
export function segmentRectDistance(from: Vec2, to: Vec2, rect: Rect): number {
  if (segmentCrossesRect(from, to, rect)) return 0
  const right = rect.x + rect.width
  const bottom = rect.y + rect.height
  const corners = [
    { x: rect.x, y: rect.y },
    { x: right, y: rect.y },
    { x: rect.x, y: bottom },
    { x: right, y: bottom },
  ]
  return Math.min(
    distance(from, closestPointInRect(rect, from)),
    distance(to, closestPointInRect(rect, to)),
    ...corners.map((corner) => pointToSegment(corner, from, to)),
  )
}
