import { DmcaAgent, distance } from '../core'
import type { Enemy, GameEvent, GameState } from '../core'
import { enemyTuning } from './enemy-tuning'
import { dmcaStandPoint } from './dmca-stand-point'
import type { Rule } from './step-result'
import type { GameTuning } from './tuning'

/**
 * One agent's walk for this step. Its spot is worked out again every step, so it follows a TV or
 * room that changed: within `arrivalDistance` of the spot it stands there (emitting
 * `enemy-arrived` when it was not standing yet), otherwise it walks to it.
 */
function approach(agent: DmcaAgent, state: GameState, tuning: GameTuning, events: GameEvent[]): Enemy {
  const { tv, bounds } = state.office
  const spot = dmcaStandPoint(agent.position, agent.radius, tv.bounds, tuning.dmca.tvGap, bounds)
  if (distance(agent.position, spot) > enemyTuning(tuning, agent).arrivalDistance) {
    return agent.walkToTv(spot)
  }
  if (agent.activity.kind === 'at-tv') return agent
  events.push({ kind: 'enemy-arrived', enemyId: agent.id, enemyKind: agent.kind })
  return agent.standAtTv()
}

/** The pursuit rule of DMCA agents: each walks to its spot beside the TV and stands there. */
export function createDmcaArrivalRule(tuning: GameTuning): Rule {
  return (state) => {
    const events: GameEvent[] = []
    const enemies = state.enemies.map((enemy) =>
      enemy instanceof DmcaAgent ? approach(enemy, state, tuning, events) : enemy,
    )
    return { state: state.withEnemies(enemies), events }
  }
}
