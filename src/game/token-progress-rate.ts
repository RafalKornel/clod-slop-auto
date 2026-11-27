import type { GameState } from '../core'
import type { GameTuning } from './tuning'

/**
 * The `tokens` progress mode: the share of the current stage added per second of work, criticals
 * not counted. A small base plus a part that grows with the square root of the tokens held, over
 * the stage's work.
 */
export function tokenProgressPerSecond(state: GameState, tuning: GameTuning): number {
  const { basePerSecond, perRootTokenPerSecond } = tuning.progress.tokenMode
  return (
    (basePerSecond + perRootTokenPerSecond * Math.sqrt(state.tokens)) /
    tuning.progress.stageWork[state.progress.stage]
  )
}
