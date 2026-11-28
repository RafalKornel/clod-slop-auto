import { ANIMATIONS } from '../../assets'
import type { Jayson } from '../../core'
import { animationFrame } from '../animation-frame'
import type { Figure } from '../figure'
import { shadow } from '../figure'
import { LOOK } from '../palette'
import { jaysonTooltip, tooltipCommands } from '../tooltip'
import { spriteAt } from './furniture-commands'

const SHADOW_RADIUS = 8

/**
 * Jayson, the tenant: an idle NPC beside the sofa, who sells the office upgrade. His sprite fills
 * his bounds from the top-left, with his feet on the bottom rows, and he is sorted with the other
 * figures by them. His name shows above him while the player is `near`.
 */
export function jaysonFigure(jayson: Jayson, near: boolean, timeSeconds: number): Figure {
  const { x, y, width, height } = jayson.bounds
  const feet = { x: x + width / 2, y: y + height - 1 }
  const tagAnchor = { x: feet.x, y: y - LOOK.nameTagGap }
  return {
    sortY: feet.y,
    body: [
      shadow({ x: feet.x, y: feet.y - SHADOW_RADIUS * 0.6 }, SHADOW_RADIUS),
      spriteAt(animationFrame(ANIMATIONS['jayson-idle'], timeSeconds, 0), jayson.bounds, 1),
    ],
    overlay: [],
    tooltip: near ? tooltipCommands(jaysonTooltip(), tagAnchor) : [],
  }
}
