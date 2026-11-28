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

/**
 * Where the bottom of an enemy's tooltip goes: just over the health bar, or over the label above
 * the bar while one shows. `top` is the top of the enemy's body.
 */
export function enemyTagAnchor(enemy: Enemy, top: number, labelled: boolean): Vec2 {
  const barCenter = top - LOOK.enemyBarGap
  const highest = labelled
    ? barCenter - LOOK.labelSize * 1.5
    : barCenter - LOOK.enemyBarHeight / 2
  return { x: enemy.position.x, y: highest - LOOK.enemyTagGap }
}
