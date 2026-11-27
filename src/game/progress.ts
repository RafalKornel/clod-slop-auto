import { STAGE_MILESTONES, STAGE_ORDER, clamp, nextStage } from '../core'
import type { GameEvent, GameState, ProgressTick, StepResult } from '../core'
import type { OfficeLevels } from './office-levels'
import { withOfficeOffer } from './office-offer'
import type { GameTuning } from './tuning'
import { withWhipOffer } from './whip-offer'

/** A tick this close to its length still counts as complete, so float error never drops a tick. */
export const TICK_EPSILON = 1e-9

/** The tick of the office (or a DMCA agent) that has none in progress. */
export const NO_TICK: ProgressTick = { seconds: 0, share: 0 }

/** Completing a stage unlocks the next office level (capped at the last one). */
function unlockOfficeLevel(
  state: GameState,
  tuning: GameTuning,
  levels: OfficeLevels,
): GameState {
  const unlocked = Math.min(
    levels.length,
    Math.max(
      state.shop.unlockedOfficeLevel,
      STAGE_ORDER.indexOf(state.progress.stage) + 2,
    ),
  )
  return withOfficeOffer(
    state.withShop(state.shop.withUnlockedOfficeLevel(unlocked)),
    tuning.office,
    levels.length,
  )
}

/**
 * Adds `gain` (a share of the stage) to the current, unfinished stage. Milestones and stage
 * events fire when crossed. Completing the stage starts the next one at once, resets the
 * office's tick, unlocks the next office level and refreshes the whip offer. After the last stage
 * the game is won.
 */
export function advanceStage(
  state: GameState,
  gain: number,
  tuning: GameTuning,
  levels: OfficeLevels,
): StepResult {
  const { progress } = state
  const { stage, completion: before } = progress
  const after = clamp(before + gain, 0, 1)
  const events: GameEvent[] = []
  for (const milestone of STAGE_MILESTONES[stage]) {
    if (before < milestone.reachedAt && after >= milestone.reachedAt) {
      events.push({ kind: 'milestone-reached', milestoneId: milestone.id })
    }
  }
  if (after < 1) {
    return { state: state.withProgress(progress.withCompletion(after)), events }
  }
  events.push({ kind: 'stage-completed', stage })
  const next = nextStage(stage)
  const completed = progress.completeStage(next)
  if (next.kind === 'next') events.push({ kind: 'stage-started', stage: next.stage })
  // The tick starts again with the new stage. Unlock from the completed stage's index, then move on.
  const unlocked = unlockOfficeLevel(state.withOfficeTick(NO_TICK), tuning, levels)
  return { state: withWhipOffer(unlocked.withProgress(completed), tuning.whip), events }
}
