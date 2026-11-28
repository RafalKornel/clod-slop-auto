import { ANIMATIONS } from '../../assets'
import { animationFrame } from '../animation-frame'
import type { Figure } from '../figure'
import { shadow } from '../figure'
import { spriteAt } from './furniture-commands'
import { JAYSON_SPOT } from './furniture'

/** Jayson's sprite is 32x32 with his feet on the bottom rows. */
const SIZE = 32
const SHADOW_RADIUS = 8

/**
 * Jayson, the tenant: an idle NPC beside the sofa. Looks only: no collision, no tooltip. Sorted
 * with the other figures by his feet.
 */
export function jaysonFigure(timeSeconds: number): Figure {
  const feet = { x: JAYSON_SPOT.x + SIZE / 2, y: JAYSON_SPOT.y + SIZE - 1 }
  return {
    sortY: feet.y,
    body: [
      shadow({ x: feet.x, y: feet.y - SHADOW_RADIUS * 0.6 }, SHADOW_RADIUS),
      spriteAt(animationFrame(ANIMATIONS['jayson-idle'], timeSeconds, 0), JAYSON_SPOT, 1),
    ],
    overlay: [],
    tooltip: [],
  }
}
