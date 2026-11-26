import type { PortProgress, StageId } from './state/progress'

/** Stages in play order. */
export const STAGE_ORDER: readonly StageId[] = [
  'it-boots',
  'it-runs',
  'it-renders',
  'it-performs',
  'master-race',
]

export const STAGE_NAMES: Readonly<Record<StageId, string>> = {
  'it-boots': 'It boots',
  'it-runs': 'It runs',
  'it-renders': 'It renders',
  'it-performs': 'It performs',
  'master-race': 'Master Race',
}

export type NextStage =
  | { readonly kind: 'next'; readonly stage: StageId }
  | { readonly kind: 'last' }

/** The stage that starts when `stage` is completed. */
export function nextStage(stage: StageId): NextStage {
  const next = STAGE_ORDER[STAGE_ORDER.indexOf(stage) + 1]
  return next === undefined ? { kind: 'last' } : { kind: 'next', stage: next }
}

export type StageStatus = 'done' | 'current' | 'locked'

/** For the TV panel: a row per stage in `STAGE_ORDER`. */
export function stageStatus(
  progress: PortProgress,
  stage: StageId,
): StageStatus {
  if (progress.completedStages.includes(stage)) return 'done'
  return progress.stage === stage ? 'current' : 'locked'
}
