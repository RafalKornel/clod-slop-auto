import { DmcaAgent } from '../core'
import type { GameEvent, GameState, ProgressTick } from '../core'
import { progressFlow } from './clod-progress-rate'
import { isAgentNearTv } from './near-tv'
import { NO_TICK, TICK_EPSILON } from './progress'
import type { Rule } from './step-result'
import type { GameTuning } from './tuning'

/** What one stealing step did. */
type StealStep = {
  readonly completion: number
  readonly tick: ProgressTick
  /** The share to report, when the tick is full and something was removed. Otherwise 0. */
  readonly reported: number
}

/** Takes `amount` off `completion` (never below 0) and adds the step to the agent's tick. */
function steal(
  completion: number,
  tick: ProgressTick,
  amount: number,
  stepSeconds: number,
  popSeconds: number,
): StealStep {
  const removed = Math.min(completion, amount)
  const seconds = tick.seconds + stepSeconds
  const share = tick.share + removed
  const left = completion - removed
  if (seconds < popSeconds - TICK_EPSILON) {
    return { completion: left, tick: { seconds, share }, reported: 0 }
  }
  return { completion: left, tick: NO_TICK, reported: share }
}

function runSteal(state: GameState, stepSeconds: number, tuning: GameTuning) {
  const flow = state.progress.isCurrentStageDone ? 0 : progressFlow(state, tuning)
  const events: GameEvent[] = []
  let completion = state.progress.completion
  const enemies = state.enemies.map((enemy) => {
    if (!(enemy instanceof DmcaAgent)) return enemy
    // Nothing to steal from here: a tick in progress is dropped, so it never pops early later.
    if (flow <= 0 || !isAgentNearTv(state, enemy, tuning)) return enemy.withStealTick(NO_TICK)
    const amount = tuning.dmca.stealShareByLevel[enemy.level] * flow * stepSeconds
    const step = steal(completion, enemy.stealTick, amount, stepSeconds, tuning.dmca.popSeconds)
    completion = step.completion
    if (step.reported > 0) {
      events.push({
        kind: 'progress-stolen',
        enemyId: enemy.id,
        enemyKind: enemy.kind,
        share: step.reported,
      })
    }
    return enemy.withStealTick(step.tick)
  })
  const next = state.withEnemies(enemies)
  return {
    state:
      completion === state.progress.completion
        ? next
        : next.withProgress(state.progress.withCompletion(completion)),
    events,
  }
}

/**
 * Every DMCA agent near the TV removes its level's `stealShareByLevel` of the progress flow (what the working Clods
 * add per second) from the current stage, never below its start; completed stages are never
 * touched. What an agent removed is reported as `progress-stolen` once per `popSeconds`.
 */
export function createProgressStealRule(tuning: GameTuning): Rule {
  return (state, input) => runSteal(state, input.stepSeconds, tuning)
}
