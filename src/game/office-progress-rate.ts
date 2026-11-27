import type { GameState } from '../core'
import { clodsOfficeRate } from './clod-progress-rate'
import { tokenProgressPerSecond } from './token-progress-rate'
import type { GameTuning } from './tuning'

/**
 * The share of the current stage the office can add per second in the current progress mode,
 * criticals not counted and whatever the Clods are doing. DMCA agents steal a part of it.
 */
export function officeProgressRate(state: GameState, tuning: GameTuning): number {
  switch (state.progressMode) {
    case 'clods':
      return clodsOfficeRate(state, tuning)
    case 'tokens':
      return tokenProgressPerSecond(state, tuning)
  }
}
