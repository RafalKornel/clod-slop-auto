import type { Troll } from '../core'
import { bodySize, centeredRect, labelCommands, shadow } from './figure'
import type { Figure } from './figure'
import { trollTooltip, tooltipCommands } from './tooltip'
import { enemyHealthBar } from './enemy-bar'
import { LOOK } from './palette'

/** The troll's visuals: sprite, spam label and variant tooltip. */
export function trollFigure(troll: Troll, near: boolean): Figure {
  const size = bodySize(troll.radius)
  const top = troll.position.y - size / 2
  const spamming = troll.activity.kind === 'spamming'
  return {
    sortY: troll.position.y + troll.radius,
    body: [
      shadow(troll.position, troll.radius),
      {
        kind: 'sprite',
        sprite: troll.level === 4 ? 'troll-huge' : 'troll',
        bounds: centeredRect(troll.position, size, size),
        flipX: false,
        alpha: 1,
      },
    ],
    overlay: [
      ...enemyHealthBar(troll, { x: troll.position.x, y: top - LOOK.enemyBarGap }),
      ...labelCommands(spamming ? '@#!?' : '', {
        x: troll.position.x,
        y: top - LOOK.enemyBarGap - LOOK.labelSize,
      }),
    ],
    tooltip: near
      ? tooltipCommands(trollTooltip(troll), {
          x: troll.position.x,
          y: top - LOOK.enemyBarGap - LOOK.labelSize * 2,
        })
      : [],
  }
}
