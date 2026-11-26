import type { StageId } from './state/progress'

export type MilestoneId =
  | 'recompile-runtime'
  | 'black-screen'
  | 'first-crash-log'
  | 'boot-menu'

export type Milestone = {
  readonly id: MilestoneId
  readonly label: string
  /** Stage completion at which this milestone is reached. */
  readonly reachedAt: number
}

/** Milestones of each stage, ordered by `reachedAt`. The last one is at 1. */
export const STAGE_MILESTONES: Readonly<Record<StageId, readonly Milestone[]>> =
  {
    'it-boots': [
      { id: 'recompile-runtime', label: 'Recompile runtime', reachedAt: 0.25 },
      { id: 'black-screen', label: 'Black screen', reachedAt: 0.5 },
      { id: 'first-crash-log', label: 'First crash log', reachedAt: 0.75 },
      { id: 'boot-menu', label: 'Boot menu', reachedAt: 1 },
    ],
  }

export type NextMilestone =
  | { readonly kind: 'pending'; readonly milestone: Milestone }
  | { readonly kind: 'all-reached' }

/** The milestone currently being worked towards. */
export function nextMilestone(
  stage: StageId,
  completion: number,
): NextMilestone {
  for (const milestone of STAGE_MILESTONES[stage]) {
    if (completion < milestone.reachedAt) {
      return { kind: 'pending', milestone }
    }
  }
  return { kind: 'all-reached' }
}
