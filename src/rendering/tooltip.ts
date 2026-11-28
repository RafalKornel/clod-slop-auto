import { DmcaAgent, Troll } from '../core'
import type { Clod, ClodFrenzy, Enemy, Vec2 } from '../core'
import type { DrawCommand, TooltipLines } from './draw-command'
import { motivationPoints } from './motivation-points'
import { DMCA_AGENT_NAME, activityName, enemyName, tierName, trollName } from './names'

export type { TooltipLines }

/** "frenzy 4s" while frenzied, the seconds left rounded up. Empty while calm or cooling down. */
function frenzyPart(frenzy: ClodFrenzy): string {
  if (frenzy.kind !== 'frenzied') return ''
  return `frenzy ${Math.ceil(frenzy.remainingSeconds)}s`
}

/**
 * The Clod's tier on the first line. The second line has its activity, its motivation in points out of
 * `capacity` (for example "working, 90/150") and, while frenzied, the frenzy time left (for example "frenzy 4s").
 * The third line is `subagents` (see `subagent-line.ts`), left out when empty.
 */
export function clodTooltip(clod: Clod, capacity: number, subagents: string): TooltipLines {
  const points = motivationPoints(clod.motivation, capacity)
  const parts = [activityName(clod.activity), `${points}/${capacity}`, frenzyPart(clod.frenzy)]
  return {
    title: `Clod (${tierName(clod.tier)})`,
    subtitles: [parts.filter((part) => part !== '').join(', '), subagents].filter((line) => line !== ''),
  }
}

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
