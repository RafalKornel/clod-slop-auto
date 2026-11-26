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
    { ...state, shop: { ...state.shop, unlockedOfficeLevel: unlocked } },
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
    const { stage, completion: before, completedStages } = state.progress
    if (completedStages.includes(stage)) return { state, events: [] }
    // Each working Clod contributes its tier's work speed.
    const speed = state.clods.reduce(
      (sum, clod) =>
        clod.activity.kind === 'working'
          ? sum + tuning.tiers[clod.tier].workSpeed
          : sum,
      0,
    )
    if (speed === 0) return { state, events: [] }
    const gain =
      (speed * tuning.progress.perWorkingClodPerSecond * input.stepSeconds) /
      tuning.progress.stageWork[stage]
    const after = clamp(before + gain, 0, 1)
    const events: GameEvent[] = []
    for (const milestone of STAGE_MILESTONES[stage]) {
      if (before < milestone.reachedAt && after >= milestone.reachedAt) {
        events.push({ kind: 'milestone-reached', milestoneId: milestone.id })
      }
    }
    if (after < 1) {
      return {
        state: { ...state, progress: { stage, completion: after, completedStages } },
        events,
      }
    }
    events.push({ kind: 'stage-completed', stage })
    const done = [...completedStages, stage]
    const next = nextStage(stage)
    const progress =
      next.kind === 'next'
        ? { stage: next.stage, completion: 0, completedStages: done }
        : { stage, completion: 1, completedStages: done }
    if (next.kind === 'next') events.push({ kind: 'stage-started', stage: next.stage })
    // Unlock from the completed stage's index, then move on.
    const unlocked = unlockOfficeLevel(state, tuning, levels)
    return { state: { ...unlocked, progress }, events }
  }
}
