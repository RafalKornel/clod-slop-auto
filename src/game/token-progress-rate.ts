import type { GameState } from '../core'
import type { GameTuning } from './tuning'

/**
 * The share of the current stage the office adds per second of work, criticals not counted and
 * whatever the Clods are doing (DMCA agents steal a part of it). A small base plus a part that grows with the square root of the tokens held, over
 * the stage's work.
 */
export function tokenProgressPerSecond(state: GameState, tuning: GameTuning): number {
  const { basePerSecond, perRootTokenPerSecond } = tuning.progress.tokenMode
  return (
    (basePerSecond + perRootTokenPerSecond * Math.sqrt(state.tokens)) /
    tuning.progress.stageWork[state.progress.stage]
  )
}
