import { nextMilestone } from '../core'
import type { PortProgress, Rect, Tv } from '../core'
import type { DrawCommand } from './draw-command'
import { COLORS } from './palette'
import { textWidth } from './text-metrics'
import { tvBarCommands } from './tv-bar'
import type { TvBarPulse } from './tv-bar'

/** The frame: a dark outer edge, then the coloured rim. */
const EDGE = 1
const FRAME = 3
const PERCENT_SIZE = 9
const LABEL_SIZE = 6
/** A long milestone name is drawn smaller to fit the screen, down to this size. */
const MIN_LABEL_SIZE = 5
const BAR_HEIGHT = 2
const BAR_MARGIN = 4
/** Shown instead of a milestone once the last one is reached. */
const ALL_REACHED_LABEL = 'Complete'

function clamp01(value: number): number {
  return Math.min(1, Math.max(0, value))
}

/** The size `label` is drawn at: the normal one, or smaller so that it fits the screen. */
function labelSize(label: string, screenWidth: number): number {
  return Math.min(LABEL_SIZE, (screenWidth - 2) / textWidth(label, 1))
}

function inset(rect: Rect, by: number): Rect {
  return { x: rect.x + by, y: rect.y + by, width: rect.width - by * 2, height: rect.height - by * 2 }
}

/** The milestone being worked towards, or an empty string when it would not fit on the screen. */
export function tvSubStage(progress: PortProgress, screenWidth: number): string {
  const next = nextMilestone(progress.stage, progress.completion)
  const label = next.kind === 'pending' ? next.milestone.label : ALL_REACHED_LABEL
  return labelSize(label, screenWidth) >= MIN_LABEL_SIZE ? label : ''
}

/** The current stage's completion as a whole percent. */
export function tvPercent(progress: PortProgress): string {
  return `${Math.round(clamp01(progress.completion) * 100)}%`
}

/** Share of the bar that is filled, from 0 to 1. */
export function tvBarFraction(progress: PortProgress): number {
  return clamp01(progress.completion)
}

/** The wall TV: a frame, a dark screen, a large percent, the sub-stage and a progress bar. */
export function tvCommands(tv: Tv, progress: PortProgress, pulse: TvBarPulse): readonly DrawCommand[] {
  const { bounds } = tv
  const screen = inset(bounds, FRAME)
  const bar: Rect = {
    x: screen.x + BAR_MARGIN,
    y: screen.y + screen.height - BAR_HEIGHT - 0.5,
    width: screen.width - BAR_MARGIN * 2,
    height: BAR_HEIGHT,
  }
  const text = (content: string, size: number, top: number): DrawCommand => ({
    kind: 'text',
    text: content,
    position: { x: screen.x + screen.width / 2, y: screen.y + top + size / 2 },
    size,
    color: COLORS.tvText,
  })
  const subStage = tvSubStage(progress, screen.width)
  return [
    { kind: 'rect', bounds, color: COLORS.tvEdge },
    { kind: 'rect', bounds: inset(bounds, EDGE), color: COLORS.tvFrame },
    { kind: 'rect', bounds: screen, color: COLORS.tvScreen },
    text(tvPercent(progress), PERCENT_SIZE, 0.5),
    ...(subStage === '' ? [] : [text(subStage, labelSize(subStage, screen.width), PERCENT_SIZE + 0.5)]),
    ...tvBarCommands(bar, tvBarFraction(progress), pulse),
  ]
}
