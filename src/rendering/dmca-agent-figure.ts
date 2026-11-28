import { ANIMATIONS } from '../assets'
import type { DmcaAgent, Tv } from '../core'
import { animationFrame } from './animation-frame'
import { animationPhase, dmcaAgentAnimation } from './character-animations'
import { enemyHealthBar } from './enemy-bar'
import { bodySize, centeredRect, labelCommands, shadow } from './figure'
import type { Figure } from './figure'
import { LOOK } from './palette'
import { dmcaAgentTooltip, tooltipCommands } from './tooltip'

/**
 * The DMCA agent's visuals: an animated sprite (walking, or standing with its notice at the TV), a
 * label while it is at the TV and a tooltip. While walking it carries the notice on the TV's side.
 */
export function dmcaAgentFigure(agent: DmcaAgent, near: boolean, tv: Tv, timeSeconds: number): Figure {
  const size = bodySize(agent.radius)
  const top = agent.position.y - size / 2
  const atTv = agent.activity.kind === 'at-tv'
  const animation = ANIMATIONS[dmcaAgentAnimation(agent.activity)]
  return {
    sortY: agent.position.y + agent.radius,
    body: [
      shadow(agent.position, agent.radius),
      {
        kind: 'sprite',
        sprite: animationFrame(animation, timeSeconds, animationPhase(agent.id)),
        bounds: centeredRect(agent.position, size, size),
        // The walking sprite holds the notice on its right.
        flipX: !atTv && tv.bounds.x + tv.bounds.width / 2 < agent.position.x,
        alpha: 1,
      },
    ],
    overlay: [
      ...enemyHealthBar(agent, { x: agent.position.x, y: top - LOOK.enemyBarGap }),
      ...labelCommands(atTv ? 'TAKEDOWN' : '', {
        x: agent.position.x,
        y: top - LOOK.enemyBarGap - LOOK.labelSize,
      }),
    ],
    tooltip: near
      ? tooltipCommands(dmcaAgentTooltip(), {
          x: agent.position.x,
          y: top - LOOK.enemyBarGap - LOOK.labelSize * 2,
        })
      : [],
  }
}
