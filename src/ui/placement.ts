import { clamp } from '../core'
import type { Vec2 } from '../core'

export type Size = { readonly width: number; readonly height: number }

/**
 * Top-left corner for a panel of `size` centred above `anchor` (CSS px),
 * kept fully inside `viewport` with `margin` to spare. If it does not fit
 * above the anchor it is clamped, so it stays on screen even over the anchor.
 */
export function placeAbove(
  anchor: Vec2,
  size: Size,
  viewport: Size,
  gap: number,
  margin: number,
): Vec2 {
  const maxX = Math.max(margin, viewport.width - size.width - margin)
  const maxY = Math.max(margin, viewport.height - size.height - margin)
  return {
    x: clamp(anchor.x - size.width / 2, margin, maxX),
    y: clamp(anchor.y - size.height - gap, margin, maxY),
  }
}
