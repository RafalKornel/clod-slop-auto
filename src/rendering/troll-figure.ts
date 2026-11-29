import { ANIMATIONS } from '../assets'
import type { Troll } from '../core'
import { animationFrame } from './animation-frame'
import { animationPhase, trollAnimation } from './character-animations'
import { bodySize, centeredRect, shadow } from './figure'
import type { Figure } from './figure'
import { enemyHealthBar, enemyTagAnchor } from './enemy-bar'
import { LOOK } from './palette'
import { tooltipCommands } from './tooltip'
import { trollLine } from './troll-lines'

/** The troll's visuals: animated sprite, health bar and its line in a bubble, up for as long as it lives. */
export function trollFigure(troll: Troll, timeSeconds: number): Figure {
  const size = bodySize(troll.radius)
  const top = troll.position.y - size / 2
  const animation = ANIMATIONS[trollAnimation(troll.level, troll.activity)]
  return {
    sortY: troll.position.y + troll.radius,
    body: [
      shadow(troll.position, troll.radius),
      {
        kind: 'sprite',
        sprite: animationFrame(animation, timeSeconds, animationPhase(troll.id)),
        bounds: centeredRect(troll.position, size, size),
        flipX: false,
        alpha: 1,
      },
    ],
    overlay: enemyHealthBar(troll, { x: troll.position.x, y: top - LOOK.enemyBarGap }),
    tooltip: tooltipCommands({ title: trollLine(troll.id), subtitles: [] }, enemyTagAnchor(troll, top, false)),
  }
}
