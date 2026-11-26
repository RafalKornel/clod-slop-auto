import { Troll } from '../core'
import type { GameState, StepInput } from '../core'
import type { Rule } from './step-result'
import { pickVariant } from './troll-variants'
import type { GameTuning } from './tuning'

function nextInterval(input: StepInput, tuning: GameTuning['troll']): number {
  const span = tuning.maxIntervalSeconds - tuning.minIntervalSeconds
  return tuning.minIntervalSeconds + input.random() * span
}

/**
 * Counts the schedule down and sends a troll towards a random unclaimed Clod.
 * When the timer fires it always draws `random` exactly three times, in this
 * order: next interval, Clod choice, troll variant (even if no troll spawns).
 */
function runSchedule(state: GameState, input: StepInput, tuning: GameTuning): GameState {
  const remaining = state.trollSchedule.secondsUntilNext - input.stepSeconds
  if (remaining > 0) {
    return state.withTrollSchedule({ secondsUntilNext: remaining })
  }
  const reset = { secondsUntilNext: nextInterval(input, tuning.troll) }
  const claimed = state.claimedClodIds()
  const candidates = state.clods.filter((clod) => !claimed.has(clod.id))
  const chosen = candidates[Math.floor(input.random() * candidates.length)]
  const variantRoll = input.random()
  const at = chosen === undefined ? null : state.office.positionOf(chosen)
  const trollCount = state.enemies.filter((enemy) => enemy.kind === 'troll').length
  if (trollCount >= tuning.troll.maxSimultaneous || chosen === undefined || at === null) {
    return state.withTrollSchedule(reset)
  }
  const body = tuning.enemies.troll
  const entrance = state.office.entrance
  const spawned = new Troll({
    id: `enemy-${state.nextEntityNumber}`,
    variant: pickVariant(variantRoll),
    position: entrance,
    radius: body.radius,
    health: body.maxHealth,
    maxHealth: body.maxHealth,
    secondsUntilAttack: 0,
    activity: { kind: 'walking', target: entrance, clodId: chosen.id },
  })
  const troll = spawned.walkTo(spawned.engagePoint(at, body.spamDistance), chosen.id)
  return state.addEnemy(troll).withTrollSchedule(reset)
}

/** The spawn rule for trolls: spawns one on a timer, at the entrance, walking to a Clod. */
export function createTrollSpawnRule(tuning: GameTuning): Rule {
  return (state, input) => ({
    state: runSchedule(state, input, tuning),
    events: [],
  })
}
