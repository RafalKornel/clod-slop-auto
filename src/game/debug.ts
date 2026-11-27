import { PortProgress, STAGE_ORDER } from '../core'
import type { DebugCommand, GameState, StageId, StepResult } from '../core'
import type { OfficeLevels } from './office-levels'
import { withOfficeOffer } from './office-offer'
import { advanceStage, resetProgressTicks } from './progress'
import { unchanged } from './step-result'
import type { GameTuning } from './tuning'
import { raiseOfficeLevel } from './upgrade-office'
import { raiseWhipLevel, setWhipLevel } from './whip-upgrade'

/**
 * Starts `stage` from zero with the stages before it done. The unlocked office level is the
 * one that normal play would have reached. An office already above it is kept.
 */
function jumpToStage(
  state: GameState,
  stage: StageId,
  tuning: GameTuning,
  levels: OfficeLevels,
): StepResult {
  const index = STAGE_ORDER.indexOf(stage)
  const progress = new PortProgress({
    stage,
    completion: 0,
    completedStages: STAGE_ORDER.slice(0, index),
  })
  const unlocked = Math.min(levels.length, index + 1)
  const jumped = resetProgressTicks(state)
    .withProgress(progress)
    .withShop(state.shop.withUnlockedOfficeLevel(unlocked))
  return {
    state: withOfficeOffer(jumped, tuning.office, levels.length),
    events: [{ kind: 'stage-started', stage }],
  }
}

/** Carries out one debug menu command: no price and no range check. */
export function performDebug(
  state: GameState,
  command: DebugCommand,
  tuning: GameTuning,
  levels: OfficeLevels,
): StepResult {
  switch (command.kind) {
    case 'add-tokens':
      return unchanged(state.earn(command.amount))
    case 'add-progress':
      return state.progress.isCurrentStageDone
        ? unchanged(state)
        : advanceStage(state, command.share, tuning, levels)
    case 'jump-to-stage':
      return jumpToStage(state, command.stage, tuning, levels)
    case 'upgrade-office':
      return raiseOfficeLevel(state, tuning, levels)
    case 'upgrade-whip':
      return raiseWhipLevel(state, tuning)
    case 'set-whip-level':
      return setWhipLevel(state, command.level, tuning)
    case 'set-whip-lab':
      return unchanged(state.withWhipLab(command.lab))
    case 'toggle-recursive-subagents':
      return unchanged(state.withRecursiveSubagents(!state.recursiveSubagents))
    case 'toggle-progress-mode':
      // Ticks start again, so one mode's unfinished tick never pops after switching back.
      return unchanged(
        resetProgressTicks(state).withProgressMode(
          state.progressMode === 'clods' ? 'tokens' : 'clods',
        ),
      )
  }
}
