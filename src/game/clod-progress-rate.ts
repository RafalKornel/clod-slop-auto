import type { Clod, GameState } from '../core'
import { subagentTokensPerSecond } from './subagent-rate'
import type { GameTuning } from './tuning'

/**
 * The share of the current stage one working Clod adds per second, criticals not counted: its
 * tier's work speed, raised by its subagents' share of extra steady income (frenzy does not
 * count), over the stage's work.
 */
export function clodProgressPerSecond(state: GameState, clod: Clod, tuning: GameTuning): number {
  const tier = tuning.tiers[clod.tier]
  const subagentBoost = 1 + subagentTokensPerSecond(state, clod.id, tuning) / tier.tokensPerSecond
  return (
    (tier.workSpeed * subagentBoost * tuning.progress.perWorkingClodPerSecond) /
    tuning.progress.stageWork[state.progress.stage]
  )
}

/** The progress flow: the share of the current stage all working Clods add per second. */
export function progressFlow(state: GameState, tuning: GameTuning): number {
  return state.clods
    .filter((clod) => clod.isWorking)
    .reduce((sum, clod) => sum + clodProgressPerSecond(state, clod, tuning), 0)
}
