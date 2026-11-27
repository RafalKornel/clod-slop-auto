import type { GameAction, GameEvent, GameState } from '../../core'
import { createSimulation } from '../../engine'
import type { Scene } from '../../scenes'
import { seededRandom } from './seeded-random'

/** The browser loop's fixed step, so headless runs play by the same timing. */
export const STEP_SECONDS = 1 / 60

export type TimeLimit =
  | { readonly kind: 'unlimited' }
  | { readonly kind: 'limited'; readonly seconds: number }

export type RunStatus = 'running' | 'time-up' | 'game-won'

export type StepRecord = {
  /** Simulated seconds at the end of the step. */
  readonly time: number
  readonly previous: GameState
  readonly current: GameState
  readonly events: readonly GameEvent[]
}

/** One run of the game: the scene, its seed and the simulated clock. */
export type Session = {
  readonly seed: number
  readonly state: () => GameState
  readonly time: () => number
  readonly status: () => RunStatus
  /** Queues an action for the next step. */
  readonly queue: (action: GameAction) => void
  /** Advances one fixed step with these actions (and any queued ones). */
  readonly step: (actions: readonly GameAction[]) => StepRecord
}

export type SessionConfig = {
  readonly scene: Scene
  readonly seed: number
  readonly limit: TimeLimit
}

export function createSession(config: SessionConfig): Session {
  let pending: readonly GameAction[] = []
  let steps = 0
  const simulation = createSimulation({
    initialState: config.scene.initialState,
    system: config.scene.step,
    actionSource: {
      takeActions: () => {
        const actions = pending
        pending = []
        return actions
      },
    },
    random: seededRandom(config.seed),
  })
  const time = (): number => steps * STEP_SECONDS

  return {
    seed: config.seed,
    state: simulation.reader.getState,
    time,
    status: () => {
      const { progress } = simulation.reader.getState()
      if (progress.stage === 'master-race' && progress.isCurrentStageDone) return 'game-won'
      // Half a step of slack, so float error never adds or drops a step at the limit.
      const { limit } = config
      return limit.kind === 'limited' && time() > limit.seconds - STEP_SECONDS / 2 ? 'time-up' : 'running'
    },
    queue: simulation.dispatch,
    step: (actions) => {
      pending = [...pending, ...actions]
      const events = simulation.step(STEP_SECONDS)
      steps += 1
      const { previous, current } = simulation.frame()
      return { time: time(), previous, current, events }
    },
  }
}
