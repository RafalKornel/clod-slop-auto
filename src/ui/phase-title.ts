import { STAGE_NAMES, STAGE_ORDER } from '../core'
import type { StageId } from '../core'

/** A stage as the HUD names it: its 1-based place in `STAGE_ORDER`, then its name. */
export function phaseTitle(stage: StageId): string {
  return `Phase ${STAGE_ORDER.indexOf(stage) + 1}: ${STAGE_NAMES[stage]}`
}
