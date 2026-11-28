import type { Rect, Vec2 } from '../../core'
import { axisRect } from './axis-rect'
import type { WallWindow } from './windows'

/** A point `along` a wall's axis and `across` it, as world x/y. */
function axisPoint(wallWindow: WallWindow, along: number, across: number): Vec2 {
  const rect = axisRect(wallWindow.axis, along, 0, across, 0)
  return { x: rect.x, y: rect.y }
}

/**
 * The corners of the light patch a window casts: the window's inner face (on a wall
 * `wallThickness` thick) and the same face moved by `sweep`, the way the light travels.
 */
export function lightPatchCorners(wallWindow: WallWindow, wallThickness: number, sweep: Vec2): readonly Vec2[] {
  const face = wallWindow.at + (wallWindow.inside * wallThickness) / 2
  const start = axisPoint(wallWindow, wallWindow.from, face)
  const end = axisPoint(wallWindow, wallWindow.to, face)
  return [
    start,
    end,
    { x: end.x + sweep.x, y: end.y + sweep.y },
    { x: start.x + sweep.x, y: start.y + sweep.y },
  ]
}

/** Where the line y = `y` crosses the outline of `corners`, as x values (none if it misses). */
function crossings(corners: readonly Vec2[], y: number): readonly number[] {
  return corners.flatMap((start, index): number[] => {
    const end = corners[(index + 1) % corners.length] ?? start
    if (start.y === end.y || y < Math.min(start.y, end.y) || y > Math.max(start.y, end.y)) return []
    return [start.x + ((y - start.y) * (end.x - start.x)) / (end.y - start.y)]
  })
}

/**
 * A convex polygon as stacked horizontal strips `step` high, each as wide as the polygon at the
 * strip's middle and rounded to whole units: a stepped, pixel-art outline.
 */
export function polygonStrips(corners: readonly Vec2[], step: number): readonly Rect[] {
  const ys = corners.map((corner) => corner.y)
  const top = Math.min(...ys)
  const bottom = Math.max(...ys)
  const count = Math.ceil((bottom - top) / step)
  return Array.from({ length: count }, (_, index): Rect[] => {
    const y = top + index * step
    const height = Math.min(step, bottom - y)
    const xs = crossings(corners, y + height / 2)
    if (xs.length === 0) return []
    const left = Math.round(Math.min(...xs))
    const right = Math.round(Math.max(...xs))
    return right > left ? [{ x: left, y, width: right - left, height }] : []
  }).flat()
}

/** The overlap of two rectangles: one rectangle, or none if they do not overlap. */
export function rectIntersection(a: Rect, b: Rect): readonly Rect[] {
  const left = Math.max(a.x, b.x)
  const top = Math.max(a.y, b.y)
  const right = Math.min(a.x + a.width, b.x + b.width)
  const bottom = Math.min(a.y + a.height, b.y + b.height)
  return right > left && bottom > top ? [{ x: left, y: top, width: right - left, height: bottom - top }] : []
}
