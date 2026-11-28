import { DmcaAgent, Troll } from '../core'
import type { Enemy, Vec2 } from '../core'
import type { DrawCommand, TooltipLines } from './draw-command'
import { DMCA_AGENT_NAME, enemyName, trollName } from './names'

export type { TooltipLines }

export function drumKitTooltip(): TooltipLines {
  return { title: 'Drum kit', subtitles: [] }
}

export function jaysonTooltip(): TooltipLines {
  return { title: 'Jayson', subtitles: [] }
}

/** The troll's name, and its level on the second line (for example "Lv 2"). */
export function trollTooltip(troll: Troll): TooltipLines {
  return { title: trollName(troll), subtitles: [`Lv ${troll.level}`] }
}

export function dmcaAgentTooltip(): TooltipLines {
  return { title: DMCA_AGENT_NAME, subtitles: ['Steals progress of decomp'] }
}

/** The tooltip of any enemy: content of its own for trolls and DMCA agents, a plain name otherwise. */
export function enemyTooltip(enemy: Enemy): TooltipLines {
  if (enemy instanceof Troll) return trollTooltip(enemy)
  if (enemy instanceof DmcaAgent) return dmcaAgentTooltip()
  return { title: enemyName(enemy), subtitles: [] }
}

/** A tooltip whose bottom edge middle sits at `anchor`. */
export function tooltipCommands(lines: TooltipLines, anchor: Vec2): readonly DrawCommand[] {
  return [{ kind: 'tooltip', anchor, lines }]
}
