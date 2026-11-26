import {
  add,
  clamp,
  closestPointInRect,
  length,
  scale,
  subtract,
  type Office,
  type Rect,
  type Vec2,
} from '../core'

/** Moves a circle so it stays fully inside `bounds`. */
function keepInside(position: Vec2, radius: number, bounds: Rect): Vec2 {
  return {
    x: clamp(position.x, bounds.x + radius, bounds.x + bounds.width - radius),
    y: clamp(position.y, bounds.y + radius, bounds.y + bounds.height - radius),
  }
}

/** Pushes a circle out of a solid rectangle along the shortest way. */
function pushOutOfRect(position: Vec2, radius: number, rect: Rect): Vec2 {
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

function resolve(
  position: Vec2,
  radius: number,
  solids: readonly Rect[],
  bounds: Rect,
): Vec2 {
  let result = position
  // A second pass settles corners between a desk and a wall.
  for (let pass = 0; pass < 2; pass += 1) {
    for (const solid of solids) result = pushOutOfRect(result, radius, solid)
    result = keepInside(result, radius, bounds)
  }
  return result
}

/**
 * Moves a circular body by `delta`, sliding along walls and solids.
 * The move is split into small sub-steps so fast bodies cannot skip a solid.
 */
export function moveCircle(
  position: Vec2,
  radius: number,
  delta: Vec2,
  bounds: Rect,
  solids: readonly Rect[],
  maxSubstepRadiusFraction: number,
): Vec2 {
  const maxSubstep = Math.max(radius * maxSubstepRadiusFraction, 1e-6)
  const substeps = Math.max(1, Math.ceil(length(delta) / maxSubstep))
  const part = scale(delta, 1 / substeps)
  let result = position
  for (let index = 0; index < substeps; index += 1) {
    result = resolve(add(result, part), radius, solids, bounds)
  }
  return result
}

/** Solid rectangles of an office (desks and the Maestro's desk). */
export function officeSolids(office: Office): readonly Rect[] {
  return [...office.desks.map((desk) => desk.bounds), office.maestroDesk.bounds]
}
