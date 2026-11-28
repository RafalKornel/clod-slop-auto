import { STAGE_ORDER } from '../core'
import type { StageId } from '../core'
import { phaseTitle } from './phase-title'

/** For an item that unlocks when the player finishes `stage`. */
export function finishCondition(current: StageId, stage: StageId): string {
  const which = stage === current ? 'current phase' : phaseTitle(stage).replace('Phase', 'phase')
  return `Finish ${which} to unlock`
}

/** For an item that unlocks when `stage`, a later one, starts. */
export function startCondition(current: StageId, stage: StageId): string {
  const isNext = STAGE_ORDER.indexOf(stage) === STAGE_ORDER.indexOf(current) + 1
  if (isNext) return finishCondition(current, current)
  return `Reach ${phaseTitle(stage).replace('Phase', 'phase')} to unlock`
}
