import type {
  ActionSink,
  ActionSource,
  GameEvent,
  GameState,
  RandomSource,
  StateReader,
  System,
} from '../core'
import { createActionQueue } from './action-queue'
import { createStateStore } from './state-store'

export type SimulationConfig = {
  readonly initialState: GameState
  readonly system: System
  /** Input actions, pulled once per step. */
  readonly actionSource: ActionSource
  readonly random: RandomSource
}

export type SimulationFrame = {
  /** State before the latest step; equal to `current` until the first step. */
  readonly previous: GameState
  readonly current: GameState
}

/** Pure driver: owns the state, runs the scene's system once per `step`. No DOM. */
export type Simulation = {
  /** Advances by one fixed step and returns that step's events. */
  readonly step: (stepSeconds: number) => readonly GameEvent[]
  readonly frame: () => SimulationFrame
  readonly reader: StateReader
  /** Queues a `ui` action for the next step. */
  readonly dispatch: ActionSink
  /** Replaces the state outright, for example to start a new game. Takes effect at once. */
  readonly replace: (state: GameState) => void
}

export function createSimulation(config: SimulationConfig): Simulation {
  const store = createStateStore(config.initialState)
  const queue = createActionQueue()
  let previous = config.initialState
  let current = config.initialState

  return {
    step(stepSeconds) {
      const actions = [...config.actionSource.takeActions(), ...queue.drain()]
      const result = config.system(current, {
        actions,
        stepSeconds,
        random: config.random,
      })
      previous = current
      current = result.state
      store.set(current)
      return result.events
    },
    frame: () => ({ previous, current }),
    reader: store.reader,
    dispatch: queue.push,
    replace(next) {
      previous = next
      current = next
      store.set(next)
    },
  }
}
