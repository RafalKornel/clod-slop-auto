import { nextMilestone } from '../core'
import type { PortProgress, Rect, Tv } from '../core'
import type { DrawCommand } from './draw-command'
import { COLORS } from './palette'
import { textWidth } from './text-metrics'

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
export function tvCommands(tv: Tv, progress: PortProgress): readonly DrawCommand[] {
  const { bounds } = tv
  const screen: Rect = {
    x: bounds.x + FRAME,
    y: bounds.y + FRAME,
    width: bounds.width - FRAME * 2,
    height: bounds.height - FRAME * 2,
  }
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
    { kind: 'rect', bounds, color: COLORS.tvFrame },
    { kind: 'rect', bounds: screen, color: COLORS.tvScreen },
    text(tvPercent(progress), PERCENT_SIZE, 0.5),
    ...(subStage === '' ? [] : [text(subStage, labelSize(subStage, screen.width), PERCENT_SIZE + 0.5)]),
    { kind: 'rect', bounds: bar, color: COLORS.barBack },
    { kind: 'rect', bounds: { ...bar, width: bar.width * tvBarFraction(progress) }, color: COLORS.tvBar },
  ]
}
