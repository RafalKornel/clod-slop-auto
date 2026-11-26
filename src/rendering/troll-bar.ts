import type { Troll, Vec2 } from '../core'
import type { DrawCommand } from './draw-command'
import { COLORS, LOOK } from './palette'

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
    {
      kind: 'rect',
      bounds: { ...bounds, width: bounds.width * troll.healthFraction },
      color: COLORS.trollBar,
    },
  ]
}
