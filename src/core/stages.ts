import type { NextStage, StageId } from './state/progress'

/** Stages in play order. */
export const STAGE_ORDER: readonly StageId[] = [
  'it-boots',
  'it-runs',
  'it-renders',
  'it-performs',
  'native-pc',
  'modding',
]

export const STAGE_NAMES: Readonly<Record<StageId, string>> = {
  'it-boots': 'It boots',
  'it-runs': 'It runs',
  'it-renders': 'It renders',
  'it-performs': 'It performs',
  'native-pc': 'Native PC',
  modding: 'Modding',
}

/** The stage that starts when `stage` is completed. */
export function nextStage(stage: StageId): NextStage {
  const next = STAGE_ORDER[STAGE_ORDER.indexOf(stage) + 1]
  return next === undefined ? { kind: 'last' } : { kind: 'next', stage: next }
}
