import { STAGE_MILESTONES, STAGE_NAMES, clamp, nextMilestone } from '../core'
import type { GameState } from '../core'

export type MilestoneRow = {
  readonly label: string
  readonly reached: boolean
}

export type TvView = {
  readonly currentLabel: string
  /** The current stage's completion, 0 to 1. */
  readonly completion: number
  /** The same as a whole percent, e.g. '30%'. */
  readonly percentLabel: string
  /** Label of the milestone being worked towards, or `Complete` after the last one. */
  readonly subStageLabel: string
  readonly milestones: readonly MilestoneRow[]
}

/** The current stage's name, completion and milestones. */
export function deriveTv(state: GameState): TvView {
  const { progress } = state
  const completion = clamp(progress.completion, 0, 1)
  const next = nextMilestone(progress.stage, progress.completion)
  return {
    currentLabel: STAGE_NAMES[progress.stage],
    completion,
    percentLabel: `${Math.round(completion * 100)}%`,
    subStageLabel: next.kind === 'pending' ? next.milestone.label : 'Complete',
    milestones: STAGE_MILESTONES[progress.stage].map((m) => ({
      label: m.label,
      reached: progress.completion >= m.reachedAt,
    })),
  }
}
