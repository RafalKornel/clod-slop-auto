import type { GameState } from '../core'
import { NO_MOD, rollCritical } from './critical'
import { isAnyAgentNearTv } from './near-tv'
import type { OfficeLevels } from './office-levels'
import { NO_TICK, TICK_EPSILON, advanceStage } from './progress'
import { unchanged } from './step-result'
import type { Rule } from './step-result'
import { tokenProgressPerSecond } from './token-progress-rate'
import type { GameTuning } from './tuning'

/**
 * What the office adds per second right now (a share of the stage):
 * 0 once the stage is done, while no Clod works, or while a DMCA agent is near the TV.
 */
export function currentTokenProgressRate(state: GameState, tuning: GameTuning): number {
  if (state.progress.isCurrentStageDone) return 0
  if (!state.clods.some((clod) => clod.isWorking)) return 0
  if (isAnyAgentNearTv(state, tuning)) return 0
  return tokenProgressPerSecond(state, tuning)
}

/**
 * Port progress, driven by the tokens held. While at least one Clod works, the stage advances
 * every step at `currentTokenProgressRate`, and the office reports it once per progress tick as
 * `office-progressed`. Each full tick rolls for a critical once, which adds the tick's share
 * times (multiplier - 1). While nothing advances, the tick is frozen. Stages advance as in
 * `advanceStage`.
 */
export function createTokenProgressRule(tuning: GameTuning, levels: OfficeLevels): Rule {
  return (state, input) => {
    const rate = currentTokenProgressRate(state, tuning)
    if (rate <= 0) return unchanged(state)
    const gain = rate * input.stepSeconds
    const seconds = state.officeTick.seconds + input.stepSeconds
    const share = state.officeTick.share + gain
    if (seconds < tuning.progress.tickSeconds - TICK_EPSILON) {
      return advanceStage(state.withOfficeTick({ seconds, share }), gain, tuning, levels)
    }
    const roll = rollCritical(tuning.critical.progress, NO_MOD, 0, input.random)
    const bonus = share * (roll.multiplier - 1)
    const advanced = advanceStage(state.withOfficeTick(NO_TICK), gain + bonus, tuning, levels)
    return {
      state: advanced.state,
      events: [
        { kind: 'office-progressed', share: share + bonus, critical: roll.critical },
        ...advanced.events,
      ],
    }
  }
}
