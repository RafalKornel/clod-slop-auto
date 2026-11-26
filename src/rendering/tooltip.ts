import { Troll } from '../core'
import type { Clod, Enemy, Vec2 } from '../core'
import type { DrawCommand } from './draw-command'
import { activityName, clodName, enemyName, tierName, trollName } from './names'
import { COLORS, LOOK } from './palette'
import { textWidth } from './text-metrics'

export type TooltipLines = {
  readonly title: string
  /** Empty when there is no second line. */
  readonly subtitle: string
}

export function clodTooltip(clod: Clod): TooltipLines {
  return {
    title: clodName(clod.id),
    subtitle: `${tierName(clod.tier)} - ${activityName(clod.activity)}`,
  }
}

export function trollTooltip(troll: Troll): TooltipLines {
  return { title: trollName(troll.variant), subtitle: '' }
}

/** The tooltip of any enemy: troll-specific content for trolls, a plain name otherwise. */
export function enemyTooltip(enemy: Enemy): TooltipLines {
  if (enemy instanceof Troll) return trollTooltip(enemy)
  return { title: enemyName(enemy), subtitle: '' }
}

/** A small label box whose bottom edge middle sits at `anchor`. */
export function tooltipCommands(lines: TooltipLines, anchor: Vec2): readonly DrawCommand[] {
  const size = LOOK.tooltipSize
  const pad = LOOK.tooltipPadding
  const rows = lines.subtitle === '' ? [lines.title] : [lines.title, lines.subtitle]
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
