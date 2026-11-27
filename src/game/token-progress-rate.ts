import type { GameState } from '../core'
import type { GameTuning } from './tuning'

/**
 * The share of the current stage the office adds per second of work, criticals not counted and
 * whatever the Clods are doing (DMCA agents steal a part of it). A base share plus a part that
 * grows with the square root of the tokens held against the stage's token scale, capped, over the
 * stage's seconds.
 */
export function tokenProgressPerSecond(state: GameState, tuning: GameTuning): number {
  const { baseShare, maxTokenFactor, stages } = tuning.progress
  const { seconds, tokenScale } = stages[state.progress.stage]
  const factor = Math.min(maxTokenFactor, Math.sqrt(state.tokens / tokenScale))
  return (baseShare + (1 - baseShare) * factor) / seconds
}
