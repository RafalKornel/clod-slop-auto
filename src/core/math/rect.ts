import { clamp } from './clamp'
import { distance, type Vec2 } from './vec2'

/** Axis-aligned rectangle. `x` and `y` are the top-left corner. */
export type Rect = {
  readonly x: number
  readonly y: number
  readonly width: number
  readonly height: number
}

/** The point of the rectangle (edge or inside) nearest to `point`. */
export function closestPointInRect(rect: Rect, point: Vec2): Vec2 {
  return {
    x: clamp(point.x, rect.x, rect.x + rect.width),
    y: clamp(point.y, rect.y, rect.y + rect.height),
  }
}

/** Width and height of a rectangle, without a position. */
export type HitBoxSize = {
  readonly width: number
  readonly height: number
}

/** A `width` x `height` rectangle centred on `center`. */
export function rectAround(center: Vec2, width: number, height: number): Rect {
  return { x: center.x - width / 2, y: center.y - height / 2, width, height }
}

/** Touching edges do not count as overlap. */
export function circleOverlapsRect(
  center: Vec2,
  radius: number,
  rect: Rect,
): boolean {
  return distance(center, closestPointInRect(rect, center)) < radius
}
