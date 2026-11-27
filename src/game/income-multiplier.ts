import type { GameState } from '../core'
import { valueAtLevel } from './level-values'
import type { GameTuning } from './tuning'

/**
 * The multiplier on all income right now: the whip level's times the office level's. Passive
 * income, whip hits and enemy defeats all use it, and so does the HUD's income line.
 */
export function globalMultiplier(state: GameState, tuning: GameTuning['income']): number {
  return (
    // The starting whip is level 0, so its entry is the first.
    valueAtLevel(tuning.whipLevelMultipliers, state.player.whipLevel + 1) *
    valueAtLevel(tuning.officeLevelMultipliers, state.office.level)
  )
}
