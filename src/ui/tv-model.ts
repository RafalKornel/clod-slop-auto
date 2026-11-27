import {
  STAGE_MILESTONES,
  STAGE_NAMES,
  STAGE_ORDER,
  clamp,
  nextMilestone,
} from '../core'
import type { GameState, StageStatus } from '../core'

export type StageRow = {
  readonly label: string
  readonly status: StageStatus
}

export type MilestoneRow = {
  readonly label: string
  readonly reached: boolean
}

export type TvView = {
  readonly stages: readonly StageRow[]
  readonly currentLabel: string
  /** Whole percent, 0 to 100. */
  readonly percent: number
  readonly percentLabel: string
  /** Label of the milestone being worked towards, or `Complete` after the last one. */
  readonly subStageLabel: string
  readonly milestones: readonly MilestoneRow[]
}

/** The TV panel: all stages, plus the current stage's completion and milestones. */
export function deriveTv(state: GameState): TvView {
  const { progress } = state
  const percent = Math.round(clamp(progress.completion, 0, 1) * 100)
  const next = nextMilestone(progress.stage, progress.completion)
  return {
    stages: STAGE_ORDER.map((stage, index) => ({
      label: `${index + 1}. ${STAGE_NAMES[stage]}`,
      status: progress.stageStatus(stage),
    })),
    currentLabel: STAGE_NAMES[progress.stage],
    percent,
    percentLabel: `${percent}%`,
    subStageLabel: next.kind === 'pending' ? next.milestone.label : 'Complete',
    milestones: STAGE_MILESTONES[progress.stage].map((m) => ({
      label: m.label,
      reached: progress.completion >= m.reachedAt,
    })),
  }
}
