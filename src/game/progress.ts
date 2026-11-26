import { STAGE_MILESTONES, STAGE_ORDER, clamp, nextStage } from '../core'
import type { GameEvent, GameState } from '../core'
import type { OfficeLevels } from './office-levels'
import { withOfficeOffer } from './office-offer'
import type { Rule } from './step-result'
import type { GameTuning } from './tuning'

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
 * Working Clods advance the stage; emits milestone and stage events when
 * crossed. Completing a stage starts the next one at once (events: milestones,
 * `stage-completed`, `stage-started`) and unlocks the next office level. After
 * the last stage the game is won: completion stays at 1 and nothing more fires.
 */
export function createProgressRule(tuning: GameTuning, levels: OfficeLevels): Rule {
  return (state, input) => {
    const { progress } = state
    const { stage, completion: before } = progress
    if (progress.isCurrentStageDone) return { state, events: [] }
    // Each working Clod contributes its tier's work speed, reported as its own share.
    const shares = state.clods
      .filter((clod) => clod.isWorking)
      .map((clod) => ({
        clodId: clod.id,
        share:
          (tuning.tiers[clod.tier].workSpeed *
            tuning.progress.perWorkingClodPerSecond *
            input.stepSeconds) /
          tuning.progress.stageWork[stage],
      }))
    if (shares.length === 0) return { state, events: [] }
    const gain = shares.reduce((sum, { share }) => sum + share, 0)
    const after = clamp(before + gain, 0, 1)
    const events: GameEvent[] = shares.map(({ clodId, share }) => ({
      kind: 'clod-progressed',
      clodId,
      share,
    }))
    for (const milestone of STAGE_MILESTONES[stage]) {
      if (before < milestone.reachedAt && after >= milestone.reachedAt) {
        events.push({ kind: 'milestone-reached', milestoneId: milestone.id })
      }
    }
    if (after < 1) {
      return {
        state: state.withProgress(progress.withCompletion(after)),
        events,
      }
    }
    events.push({ kind: 'stage-completed', stage })
    const next = nextStage(stage)
    const completed = progress.completeStage(next)
    if (next.kind === 'next') events.push({ kind: 'stage-started', stage: next.stage })
    // Unlock from the completed stage's index, then move on.
    const unlocked = unlockOfficeLevel(state, tuning, levels)
    return { state: unlocked.withProgress(completed), events }
  }
}
