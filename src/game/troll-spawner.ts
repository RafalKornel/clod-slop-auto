import { Troll } from '../core'
import type { GameState, StepInput } from '../core'
import type { Rule } from './step-result'
import { pickTrollLevel } from './troll-level'
import { pickVariant } from './troll-variants'
import type { GameTuning, TrollSpawn } from './tuning'

/**
 * The spawn rule for the office's level: index 0 is level 1, and a level above
 * the list uses the last entry.
 */
export function spawnForOfficeLevel(
  byOfficeLevel: readonly [TrollSpawn, ...TrollSpawn[]],
  officeLevel: number,
): TrollSpawn {
  const index = Math.max(0, Math.min(byOfficeLevel.length, officeLevel) - 1)
  return byOfficeLevel[index] ?? byOfficeLevel[0]
}

function nextInterval(input: StepInput, spawn: TrollSpawn): number {
  const span = spawn.maxIntervalSeconds - spawn.minIntervalSeconds
  return spawn.minIntervalSeconds + input.random() * span
}

/**
 * Counts the schedule down and sends a troll towards a random unclaimed Clod.
 * The spawn entry is the one for the office's level. When the timer fires it
 * always draws `random` exactly four times, in this order: next interval, Clod
 * choice, troll variant, troll level (even if no troll spawns).
 */
function runSchedule(state: GameState, input: StepInput, tuning: GameTuning): GameState {
  const remaining = state.trollSchedule.secondsUntilNext - input.stepSeconds
  if (remaining > 0) {
    return state.withTrollSchedule({ secondsUntilNext: remaining })
  }
  const spawn = spawnForOfficeLevel(tuning.troll.byOfficeLevel, state.office.level)
  const reset = { secondsUntilNext: nextInterval(input, spawn) }
  const claimed = state.claimedClodIds()
  const candidates = state.clods.filter((clod) => !claimed.has(clod.id))
  const chosen = candidates[Math.floor(input.random() * candidates.length)]
  const variantRoll = input.random()
  const levelRoll = input.random()
  const at = chosen === undefined ? null : state.office.positionOf(chosen)
  const trollCount = state.enemies.filter((enemy) => enemy.kind === 'troll').length
  if (trollCount >= spawn.maxSimultaneous || chosen === undefined || at === null) {
    return state.withTrollSchedule(reset)
  }
  const level = pickTrollLevel(levelRoll, spawn.levelWeights)
  const body = tuning.enemies.troll[level]
  const entrance = state.office.entrance
  const spawned = new Troll({
    id: `enemy-${state.nextEntityNumber}`,
    variant: pickVariant(variantRoll),
    level,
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
