import type { Rect } from '../../core'
import { WATER } from './rooms'

/** What the camera may show: the map with `margin` around it, and the water above it. */
export function cameraArea(bounds: Rect, margin: number): Rect {
  const top = Math.min(bounds.y - margin, WATER.y)
  return {
    x: bounds.x - margin,
    y: top,
    width: bounds.width + margin * 2,
    height: bounds.y + bounds.height + margin - top,
  }
}
