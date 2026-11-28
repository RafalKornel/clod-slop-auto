import { DmcaAgent, Troll } from '../core'
import type { Clod, ClodFrenzy, Enemy, Vec2 } from '../core'
import type { DrawCommand } from './draw-command'
import { motivationPoints } from './motivation-points'
import { DMCA_AGENT_NAME, activityName, enemyName, tierName, trollName } from './names'
import { COLORS, LOOK } from './palette'
import { textWidth } from './text-metrics'

export type TooltipLines = {
  readonly title: string
  /** The lines under the title, top to bottom. Empty when there are none. */
  readonly subtitles: readonly string[]
}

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

/** A small label box whose bottom edge middle sits at `anchor`. */
export function tooltipCommands(lines: TooltipLines, anchor: Vec2): readonly DrawCommand[] {
  const size = LOOK.tooltipSize
  const pad = LOOK.tooltipPadding
  const rows = [lines.title, ...lines.subtitles]
  const width = Math.max(...rows.map((row) => textWidth(row, size))) + pad * 2
  const rowHeight = size + 1
  const height = rows.length * rowHeight + pad * 2
  const top = anchor.y - height
  const text: DrawCommand[] = rows.map((row, index) => ({
    kind: 'text',
    text: row,
    position: { x: anchor.x, y: top + pad + rowHeight * index + rowHeight / 2 },
    size,
    color: index === 0 ? COLORS.tooltipText : COLORS.tooltipSubtext,
  }))
  return [
    {
      kind: 'rect',
      bounds: { x: anchor.x - width / 2, y: top, width, height },
      color: COLORS.tooltipBack,
    },
    ...text,
  ]
}
