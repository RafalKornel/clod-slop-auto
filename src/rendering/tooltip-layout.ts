import type { Rect, Vec2 } from '../core'
import type { TooltipLines } from './draw-command'
import { TOOLTIP } from './palette'
import { textWidth } from './text-metrics'

/** One line of a tooltip, in CSS pixels. */
export type TooltipRow = {
  readonly text: string
  /** Middle of the text. */
  readonly position: Vec2
  readonly size: number
  readonly bold: boolean
  readonly color: string
}

export type TooltipLayout = {
  /** The soft backing behind the lines. */
  readonly backing: Rect
  readonly rows: readonly TooltipRow[]
}

/** Where a tooltip's parts go when its bottom edge middle is at `anchor`, in CSS pixels. */
export function tooltipLayout(lines: TooltipLines, anchor: Vec2): TooltipLayout {
  const styled = [
    { text: lines.title, size: TOOLTIP.titleSize, bold: true, color: TOOLTIP.titleColor },
    ...lines.subtitles.map((text) => ({
      text,
      size: TOOLTIP.subtitleSize,
      bold: false,
      color: TOOLTIP.subtitleColor,
    })),
  ]
  const heights = styled.map((row) => Math.round(row.size * TOOLTIP.lineHeight))
  const width = Math.max(...styled.map((row) => textWidth(row.text, row.size))) + TOOLTIP.paddingX * 2
  const height = heights.reduce((sum, h) => sum + h, 0) + TOOLTIP.paddingY * 2
  const top = anchor.y - height
  let rowTop = top + TOOLTIP.paddingY
  const rows = styled.map((row, index) => {
    const rowHeight = heights[index] ?? 0
    const position = { x: anchor.x, y: rowTop + rowHeight / 2 }
    rowTop += rowHeight
    return { ...row, position }
  })
  return { backing: { x: anchor.x - width / 2, y: top, width, height }, rows }
}
