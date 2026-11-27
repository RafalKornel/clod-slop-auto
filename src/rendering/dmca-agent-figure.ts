import type { DmcaAgent, Tv } from '../core'
import { enemyHealthBar } from './enemy-bar'
import { bodySize, centeredRect, labelCommands, shadow } from './figure'
import type { Figure } from './figure'
import { LOOK } from './palette'
import { dmcaAgentTooltip, tooltipCommands } from './tooltip'

/** The DMCA agent's visuals: a sprite facing the TV, a label while it is at the TV and a tooltip. */
export function dmcaAgentFigure(agent: DmcaAgent, near: boolean, tv: Tv): Figure {
  const size = bodySize(agent.radius)
  const top = agent.position.y - size / 2
  const atTv = agent.activity.kind === 'at-tv'
  return {
    sortY: agent.position.y + agent.radius,
    body: [
      shadow(agent.position, agent.radius),
      {
        kind: 'sprite',
        sprite: 'dmca-agent',
        bounds: centeredRect(agent.position, size, size),
        // The sprite faces right.
        flipX: tv.bounds.x + tv.bounds.width / 2 < agent.position.x,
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
