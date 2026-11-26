import { STAGE_MILESTONES, clamp } from '../core'
import type { GameEvent } from '../core'
import type { Rule } from './step-result'
import type { GameTuning } from './tuning'

/** Working Clods advance the stage; emits milestone and stage events when crossed. */
export function createProgressRule(tuning: GameTuning): Rule {
  return (state, input) => {
    const working = state.clods.filter(
      (clod) => clod.activity.kind === 'working',
    ).length
    const before = state.progress.completion
    if (working === 0 || before >= 1) return { state, events: [] }
    const gain =
      working * tuning.progress.perWorkingClodPerSecond * input.stepSeconds
    const after = clamp(before + gain, 0, 1)
    const stage = state.progress.stage
    const events: GameEvent[] = []
    for (const milestone of STAGE_MILESTONES[stage]) {
      if (before < milestone.reachedAt && after >= milestone.reachedAt) {
        events.push({ kind: 'milestone-reached', milestoneId: milestone.id })
      }
    }
    if (after >= 1) events.push({ kind: 'stage-completed', stage })
    // D4: start the next stage and unlock the office upgrade on completion.
    const completedStages =
      after >= 1 && !state.progress.completedStages.includes(stage)
        ? [...state.progress.completedStages, stage]
        : state.progress.completedStages
    return {
      state: {
        ...state,
        progress: { stage, completion: after, completedStages },
      },
      events,
    }
  }
}
