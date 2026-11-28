import { clamp } from './clamp'
import { closestPointInRect, type Rect } from './rect'
import { add, length, scale, subtract, type Vec2 } from './vec2'

/** Moves a circle so it stays fully inside `bounds`. */
function keepInside(position: Vec2, radius: number, bounds: Rect): Vec2 {
  return {
    x: clamp(position.x, bounds.x + radius, bounds.x + bounds.width - radius),
    y: clamp(position.y, bounds.y + radius, bounds.y + bounds.height - radius),
  }
}

/** Pushes a circle out of a solid rectangle along the shortest way. */
function pushOutOfRect(position: Vec2, radius: number, rect: Rect): Vec2 {
  // Quick way out (most solids are far away): the circle's box misses the rectangle.
  if (
    position.x + radius <= rect.x ||
    position.x - radius >= rect.x + rect.width ||
    position.y + radius <= rect.y ||
    position.y - radius >= rect.y + rect.height
  ) {
    return position
  }
  const closest = closestPointInRect(rect, position)
  const offset = subtract(position, closest)
  const gap = length(offset)
  if (gap >= radius) return position
  if (gap > 0) return add(closest, scale(offset, radius / gap))

  // Centre is inside the rectangle: leave through the nearest side.
  const left = position.x - rect.x
  const right = rect.x + rect.width - position.x
  const top = position.y - rect.y
  const bottom = rect.y + rect.height - position.y
  const nearest = Math.min(left, right, top, bottom)
  if (nearest === left) return { x: rect.x - radius, y: position.y }
  if (nearest === right) {
    return { x: rect.x + rect.width + radius, y: position.y }
  }
  if (nearest === top) return { x: position.x, y: rect.y - radius }
  return { x: position.x, y: rect.y + rect.height + radius }
}

/**
 * A circle at `position` pushed out of every solid (along the shortest way) and kept inside
 * `bounds`. A second pass settles corners between a solid and another solid or the bounds.
 */
export function pushCircleOut(
  position: Vec2,
  radius: number,
  solids: readonly Rect[],
  bounds: Rect,
): Vec2 {
  let result = position
  for (let pass = 0; pass < 2; pass += 1) {
    for (const solid of solids) result = pushOutOfRect(result, radius, solid)
    result = keepInside(result, radius, bounds)
  }
  return result
}
