import type { GameState } from '../state/game-state'
import type { GameAction } from './actions'
import type { GameEvent } from './events'

/** Returns a number from 0 (inclusive) to 1 (exclusive). */
export type RandomSource = () => number

export type StepInput = {
  readonly actions: readonly GameAction[]
  readonly stepSeconds: number
  readonly random: RandomSource
}

export type StepResult = {
  readonly state: GameState
  readonly events: readonly GameEvent[]
}

/**
 * One pure part of the simulation. A scene chains systems, passing the state
 * from one to the next and collecting their events.
 *
 * Field ownership, so that systems do not overwrite each other:
 * - `physics` writes `player.position`, `player.facing`, `player.motion`
 *   and `trolls[].position`.
 * - `game` writes every other field, including adding and removing entities.
 */
export type System = (state: GameState, input: StepInput) => StepResult
