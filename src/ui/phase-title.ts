import { STAGE_NAMES, STAGE_ORDER } from '../core'
import type { StageId } from '../core'

function phaseNumber(stage: StageId): number {
  return STAGE_ORDER.indexOf(stage) + 1
}

/** The HUD's phase line: the stage's 1-based place in `STAGE_ORDER`, then its name. */
export function phaseTitle(stage: StageId): string {
  return `Phase: ${phaseNumber(stage)} - ${STAGE_NAMES[stage]}`
}

/** A phase named inside a sentence, e.g. 'phase 2: It runs'. */
export function phaseName(stage: StageId): string {
  return `phase ${phaseNumber(stage)}: ${STAGE_NAMES[stage]}`
}
