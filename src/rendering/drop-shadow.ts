import type { SpriteId } from '../assets'
import type { Rect } from '../core'
import type { DrawCommand } from './draw-command'

/** Light comes from the top-left (docs/art/STYLE_GUIDE.md), so shadows fall down and right. */
export const DROP_SHADOW = {
  /** World units right and down of the sprite. */
  offset: { x: 2, y: 3 },
  /** Dusk ink (`O`, #1a1023) at 30 %. */
  color: 'rgba(26, 16, 35, 0.3)',
} as const

/** The sprite's silhouette as a soft shadow, offset down-right of `bounds`. Draw it before the sprite. */
export function dropShadow(sprite: SpriteId, bounds: Rect): DrawCommand {
  return {
    kind: 'sprite-shadow',
    sprite,
    bounds: { ...bounds, x: bounds.x + DROP_SHADOW.offset.x, y: bounds.y + DROP_SHADOW.offset.y },
    color: DROP_SHADOW.color,
  }
}
