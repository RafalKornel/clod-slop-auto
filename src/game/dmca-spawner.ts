import { DmcaAgent } from '../core'
import type { GameState, StepInput } from '../core'
import { dmcaLevelFor } from './dmca-level'
import { dmcaStandPoint } from './dmca-stand-point'
import type { Rule } from './step-result'
import { groupPosition } from './troll-group'
import type { GameTuning } from './tuning'

/** Whether an agent could spawn now. The spawn timer only counts down while this holds. */
function canSpawn(state: GameState, tuning: GameTuning): boolean {
  const agents = state.enemies.filter((enemy) => enemy.kind === 'dmca-agent').length
  return (
    state.office.level >= tuning.dmca.minOfficeLevel &&
    !state.progress.isCurrentStageDone &&
    agents < tuning.dmca.maxSimultaneous
  )
}

/** A new agent at the entrance, walking to its spot beside the TV. */
function spawnAgent(state: GameState, tuning: GameTuning): GameState {
  const level = dmcaLevelFor(state.office.level, tuning.dmca.minOfficeLevel)
  const body = tuning.enemies.dmcaAgent[level]
  const { entrance, bounds, tv } = state.office
  // A group of one: exactly the entrance, kept inside the room and off any wall.
  const position = state.office.clearSpotNear(groupPosition(entrance, 0, 1, 0, body.radius, bounds), body.radius)
  const target = dmcaStandPoint(position, body.radius, tv.bounds, tuning.dmca.tvGap, bounds)
  return state.addEnemy(
    new DmcaAgent({
      id: `enemy-${state.nextEntityNumber}`,
      level,
      position,
      radius: body.radius,
      health: body.maxHealth,
      maxHealth: body.maxHealth,
      secondsUntilAttack: 0,
      activity: { kind: 'walking-to-tv', target },
      stealTick: { seconds: 0, share: 0 },
    }),
  )
}

function runSchedule(state: GameState, input: StepInput, tuning: GameTuning): GameState {
  if (!canSpawn(state, tuning)) return state
  const remaining = state.dmcaSchedule.secondsUntilNext - input.stepSeconds
  if (remaining > 0) return state.withDmcaSchedule({ secondsUntilNext: remaining })
  const { minIntervalSeconds, maxIntervalSeconds } = tuning.dmca
  const next = minIntervalSeconds + input.random() * (maxIntervalSeconds - minIntervalSeconds)
  return spawnAgent(state, tuning).withDmcaSchedule({ secondsUntilNext: next })
}

/**
 * The spawn rule for DMCA agents: one at a time from the entrance, on a timer that runs only
 * while an agent could spawn (see `canSpawn`). Draws `random` once per spawn, for the next
 * interval.
 */
export function createDmcaSpawnRule(tuning: GameTuning): Rule {
  return (state, input) => ({
    state: runSchedule(state, input, tuning),
    events: [],
  })
}
