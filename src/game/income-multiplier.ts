import type { GameState } from '../core'
import { valueAtLevel } from './level-values'
import type { GameTuning } from './tuning'

/**
 * The multiplier on whip income right now: the whip level's. Whip hits on Clods and subagents
 * use it, and so do passive income and the HUD's income line. The office does not multiply it.
 */
export function globalMultiplier(state: GameState, tuning: GameTuning['income']): number {
  // The starting whip is level 0, so its entry is the first.
  return valueAtLevel(tuning.whipLevelMultipliers, state.player.whipLevel + 1)
}

/**
 * The multiplier on a troll defeat's tokens: the bonus multiplier of the highest tier among the
 * player's Clods (1 with no Clods), times the whip multiplier.
 */
export function defeatMultiplier(
  state: GameState,
  tuning: GameTuning['income'],
  tiers: GameTuning['tiers'],
): number {
  const highest = Math.max(1, ...state.clods.map((clod) => tiers[clod.tier].bonusMultiplier))
  return highest * globalMultiplier(state, tuning)
}
