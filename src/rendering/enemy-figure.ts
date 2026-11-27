import { DmcaAgent, Troll } from '../core'
import type { Enemy, Tv } from '../core'
import { dmcaAgentFigure } from './dmca-agent-figure'
import { bodySize, shadow } from './figure'
import type { Figure } from './figure'
import { enemyHealthBar } from './enemy-bar'
import { COLORS, LOOK } from './palette'
import { enemyTooltip, tooltipCommands } from './tooltip'
import { trollFigure } from './troll-figure'

/**
 * The visuals of one enemy. Each kind has its own figure; a kind without one yet
 * gets a plain placeholder circle, its health bar and its name. `tv` is for kinds
 * that face the TV.
 */
export function enemyFigure(enemy: Enemy, near: boolean, tv: Tv): Figure {
  if (enemy instanceof Troll) return trollFigure(enemy, near)
  if (enemy instanceof DmcaAgent) return dmcaAgentFigure(enemy, near, tv)
  const size = bodySize(enemy.radius)
  const top = enemy.position.y - size / 2
  return {
    sortY: enemy.position.y + enemy.radius,
    body: [
      shadow(enemy.position, enemy.radius),
      {
        kind: 'circle',
        center: enemy.position,
        radius: enemy.radius,
        color: COLORS.enemyPlaceholder,
      },
    ],
    overlay: enemyHealthBar(enemy, { x: enemy.position.x, y: top - LOOK.enemyBarGap }),
    tooltip: near
      ? tooltipCommands(enemyTooltip(enemy), {
          x: enemy.position.x,
          y: top - LOOK.enemyBarGap - LOOK.labelSize,
        })
      : [],
  }
}
