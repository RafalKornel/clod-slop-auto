import type { Clod, GameState } from '../core'
import { subagentTokensPerSecond } from './subagent-rate'
import type { GameTuning } from './tuning'

/** The share of the current stage a Clod's tier alone adds per second of work. */
function tierProgressPerSecond(state: GameState, clod: Clod, tuning: GameTuning): number {
  return (
    (tuning.tiers[clod.tier].workSpeed * tuning.progress.perWorkingClodPerSecond) /
    tuning.progress.stageWork[state.progress.stage]
  )
}

/**
 * The share of the current stage one working Clod adds per second, criticals not counted: its
 * tier's work speed, raised by its subagents' share of extra steady income (frenzy does not
 * count), over the stage's work.
 */
export function clodProgressPerSecond(state: GameState, clod: Clod, tuning: GameTuning): number {
  const tier = tuning.tiers[clod.tier]
  const subagentBoost = 1 + subagentTokensPerSecond(state, clod.id, tuning) / tier.tokensPerSecond
  return tierProgressPerSecond(state, clod, tuning) * subagentBoost
}

/**
 * The `clods` progress mode's rough estimate of what the office can make: the share of the current stage all its Clods would
 * add per second by their tiers. It depends only on how many Clods there are and their tiers, not
 * on what they are doing or on subagents.
 */
export function clodsOfficeRate(state: GameState, tuning: GameTuning): number {
  return state.clods.reduce((sum, clod) => sum + tierProgressPerSecond(state, clod, tuning), 0)
}
