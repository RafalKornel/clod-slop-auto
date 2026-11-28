import { DmcaAgent } from '../core'
import type { GameState, RandomSource, StepInput } from '../core'
import { dmcaLevelFor } from './dmca-level'
import { dmcaStandPoint } from './dmca-stand-point'
import { pickEntrance } from './pick-entrance'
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

/** A new agent at one of the entrances, walking to its spot beside the TV. */
function spawnAgent(state: GameState, random: RandomSource, tuning: GameTuning): GameState {
  const level = dmcaLevelFor(state.office.level, tuning.dmca.minOfficeLevel)
  const body = tuning.enemies.dmcaAgent[level]
  const { bounds, tv } = state.office
  const entrance = pickEntrance(state.office.entrances, random)
  // A group of one: exactly on the entrance, kept inside its area and off any wall.
  const position = state.office.clearSpotNear(
    groupPosition(entrance.at, 0, 1, 0, body.radius, entrance.area),
    body.radius,
  )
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
      push: { kind: 'none' },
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
  return spawnAgent(state, input.random, tuning).withDmcaSchedule({ secondsUntilNext: next })
}

/**
 * The spawn rule for DMCA agents: one at a time from one of the entrances, on a timer that runs only
 * while an agent could spawn (see `canSpawn`). Each spawn draws `random` for the next interval,
 * then for the entrance (see `pickEntrance`).
 */
export function createDmcaSpawnRule(tuning: GameTuning): Rule {
  return (state, input) => ({
    state: runSchedule(state, input, tuning),
    events: [],
  })
}
