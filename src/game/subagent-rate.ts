import type { ClodId, GameState } from '../core'
import type { GameTuning } from './tuning'

/** The combined steady tokens per second of a Clod's alive subagents, before multipliers. */
export function subagentTokensPerSecond(state: GameState, clodId: ClodId, tuning: GameTuning): number {
  return state
    .subagentsOf(clodId)
    .reduce((sum, subagent) => sum + tuning.subagents.models[subagent.model].tokensPerSecond, 0)
}
