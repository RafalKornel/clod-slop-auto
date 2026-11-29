import { DmcaAgent } from '../core'
import type { Enemy, Vec2 } from '../core'
import type { DrawCommand, TooltipLines } from './draw-command'
import { DMCA_AGENT_NAME, enemyName } from './names'

export type { TooltipLines }

export function drumKitTooltip(): TooltipLines {
  return { title: 'Drum kit', subtitles: [] }
}

export function jaysonTooltip(): TooltipLines {
  return { title: 'Jayson', subtitles: [] }
}

export function dmcaAgentTooltip(): TooltipLines {
  return { title: DMCA_AGENT_NAME, subtitles: ['Steals progress of decomp'] }
}

/** The tooltip of any enemy: content of its own for DMCA agents, a plain name otherwise. Trolls have none. */
export function enemyTooltip(enemy: Enemy): TooltipLines {
  if (enemy instanceof DmcaAgent) return dmcaAgentTooltip()
  return { title: enemyName(enemy), subtitles: [] }
}

/** A tooltip whose bottom edge middle sits at `anchor`. */
export function tooltipCommands(lines: TooltipLines, anchor: Vec2): readonly DrawCommand[] {
  return [{ kind: 'tooltip', anchor, lines }]
}
