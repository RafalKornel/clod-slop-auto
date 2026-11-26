import type { Troll, Vec2 } from '../core'
import type { DrawCommand } from './draw-command'
import { COLORS, LOOK } from './palette'

/** Health left as a share of max, from 0 to 1. */
export function healthFraction(troll: Troll): number {
  if (troll.maxHealth <= 0) return 0
  return Math.min(1, Math.max(0, troll.health / troll.maxHealth))
}

/** A health bar centered on `center`. */
export function trollHealthBar(troll: Troll, center: Vec2): readonly DrawCommand[] {
  const bounds = {
    x: center.x - LOOK.trollBarWidth / 2,
    y: center.y - LOOK.trollBarHeight / 2,
    width: LOOK.trollBarWidth,
    height: LOOK.trollBarHeight,
  }
  return [
    { kind: 'rect', bounds, color: COLORS.trollBarBack },
    { kind: 'rect', bounds: { ...bounds, width: bounds.width * healthFraction(troll) }, color: COLORS.trollBar },
  ]
}
