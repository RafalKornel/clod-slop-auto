import type { Vec2 } from '../core'
import type { TooltipLines } from './draw-command'
import { TOOLTIP } from './palette'
import type { DrawingSurface } from './surface'
import { tooltipLayout } from './tooltip-layout'

/** Draws one tooltip with its bottom edge middle at `anchor`, in CSS pixels. */
export function drawTooltip(surface: DrawingSurface, lines: TooltipLines, anchor: Vec2): void {
  const { backing, rows } = tooltipLayout(lines, anchor)
  surface.fillSoftRect(backing, TOOLTIP.radius, TOOLTIP.blur, TOOLTIP.backing)
  for (const row of rows) {
    surface.fillOutlinedText(row.text, row.position, row.size, row.bold, row.color, TOOLTIP.outline)
  }
}
