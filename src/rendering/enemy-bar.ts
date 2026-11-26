import type { Enemy, Vec2 } from '../core'
import type { DrawCommand } from './draw-command'
import { COLORS, LOOK } from './palette'

/** A health bar centered on `center`, for any enemy. */
export function enemyHealthBar(enemy: Enemy, center: Vec2): readonly DrawCommand[] {
  const bounds = {
    x: center.x - LOOK.enemyBarWidth / 2,
    y: center.y - LOOK.enemyBarHeight / 2,
    width: LOOK.enemyBarWidth,
    height: LOOK.enemyBarHeight,
  }
  return [
    { kind: 'rect', bounds, color: COLORS.enemyBarBack },
    {
      kind: 'rect',
      bounds: { ...bounds, width: bounds.width * enemy.healthFraction },
      color: COLORS.enemyBar,
    },
  ]
}
