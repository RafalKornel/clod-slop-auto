import { DmcaAgent } from '../core'
import type { GameEvent, GameState, ProgressTick } from '../core'
import { isAgentNearTv } from './near-tv'
import { NO_TICK, TICK_EPSILON } from './progress'
import type { Rule } from './step-result'
import { tokenProgressPerSecond } from './token-progress-rate'
import type { GameTuning } from './tuning'

/**
 * The share of the current stage that DMCA agents remove per second right now: each near agent's
 * `stealShareByLevel` of the office's progress rate, summed. Zero when the stage is done, has no
 * progress yet, or no agent is near the TV. Same rate as `runSteal` uses.
 */
export function currentProgressStealRate(state: GameState, tuning: GameTuning): number {
  if (state.progress.isCurrentStageDone || state.progress.completion <= 0) return 0
  const rate = tokenProgressPerSecond(state, tuning)
  let total = 0
  for (const enemy of state.enemies) {
    if (enemy instanceof DmcaAgent && isAgentNearTv(state, enemy, tuning)) {
      total += tuning.dmca.stealShareByLevel[enemy.level] * rate
    }
  }
  return total
}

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
  const rate = state.progress.isCurrentStageDone ? 0 : tokenProgressPerSecond(state, tuning)
  const events: GameEvent[] = []
  let completion = state.progress.completion
  const enemies = state.enemies.map((enemy) => {
    if (!(enemy instanceof DmcaAgent)) return enemy
    // Nothing to steal from here: a tick in progress is dropped, so it never pops early later.
    if (rate <= 0 || !isAgentNearTv(state, enemy, tuning)) return enemy.withStealTick(NO_TICK)
    const amount = tuning.dmca.stealShareByLevel[enemy.level] * rate * stepSeconds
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
 * Every DMCA agent near the TV removes its level's `stealShareByLevel` of the office's progress
 * rate (see `tokenProgressPerSecond`: it counts whether or not the Clods work)
 * from the current stage, never below its start; completed stages are never touched. What an agent
 * removed is reported as `progress-stolen` once per `popSeconds`.
 */
export function createProgressStealRule(tuning: GameTuning): Rule {
  return (state, input) => runSteal(state, input.stepSeconds, tuning)
}
