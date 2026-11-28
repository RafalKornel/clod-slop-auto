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
 * - `physics` writes `player.position`, `player.facing`, `player.motion` and clears `player.repel` when a push ends,
 *   `enemies[].position` and the position and heading of fleeing Clods and the
 *   position of returning Clods (`clods[].activity`), and subagent positions and targets. It reads
 *   `office.bounds`, `office.house` (walls and railings block every body; through `wallRects()`),
 *   `office.desks[].seat`, `office.drumKit.bounds` (solid for the player only) and never changes
 *   `office`. It reads `player.speedBoost` for the walking speed.
 * - `game` writes every other field: `player.whip`, `player.repel` (only to start a push), `player.speedBoost`, `clods` (except fleeing
 *   positions), `enemies` (except positions), `trollSchedule`, `dmcaSchedule`, `tokens`, `shop` (all prices and the office
 *   upgrade offer), `progress` (including `completedStages`), `office` (level,
 *   bounds, desks, desk spots, TV, Jayson, drum kit, locked rooms, entrances: changed by desk
 *   purchases and office upgrades; `house` never changes) and `nextEntityNumber`. It also adds and
 *   removes entities.
 * - Run `physics` before `game` so `game` sees fresh positions.
 */
export type System = (state: GameState, input: StepInput) => StepResult
