import { STAGE_NAMES } from '../core'
import type { PortProgress, Rect, Tv } from '../core'
import type { DrawCommand } from './draw-command'
import { COLORS } from './palette'
import { textWidth } from './text-metrics'

const FRAME = 3
const LABEL_SIZE = 6
const BAR_HEIGHT = 4
const BAR_MARGIN = 4

function clamp01(value: number): number {
  return Math.min(1, Math.max(0, value))
}

/** The stage label, or an empty string when it would not fit on the screen. */
export function tvLabel(progress: PortProgress, screenWidth: number): string {
  const label = STAGE_NAMES[progress.stage]
  return textWidth(label, LABEL_SIZE) <= screenWidth - 4 ? label : ''
}

/** Share of the bar that is filled, from 0 to 1. */
export function tvBarFraction(progress: PortProgress): number {
  return clamp01(progress.completion)
}

/** The wall TV: a frame, a dark screen, the stage label and a progress bar. */
export function tvCommands(tv: Tv, progress: PortProgress): readonly DrawCommand[] {
  const { bounds } = tv
  const screen: Rect = {
    x: bounds.x + FRAME,
    y: bounds.y + FRAME,
    width: bounds.width - FRAME * 2,
    height: bounds.height - FRAME * 2,
  }
  const barWidth = screen.width - BAR_MARGIN * 2
  const bar: Rect = {
    x: screen.x + BAR_MARGIN,
    y: screen.y + screen.height - BAR_MARGIN - BAR_HEIGHT / 2,
    width: barWidth,
    height: BAR_HEIGHT,
  }
  const label = tvLabel(progress, screen.width)
  const labelCommands: DrawCommand[] =
    label === ''
      ? []
      : [
          {
            kind: 'text',
            text: label,
            position: { x: screen.x + screen.width / 2, y: screen.y + (bar.y - screen.y) / 2 },
            size: LABEL_SIZE,
            color: COLORS.tvText,
          },
        ]
  return [
    { kind: 'rect', bounds, color: COLORS.tvFrame },
    { kind: 'rect', bounds: screen, color: COLORS.tvScreen },
    ...labelCommands,
    { kind: 'rect', bounds: bar, color: COLORS.barBack },
    { kind: 'rect', bounds: { ...bar, width: bar.width * tvBarFraction(progress) }, color: COLORS.tvBar },
  ]
}
