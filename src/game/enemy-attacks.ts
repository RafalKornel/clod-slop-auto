import { distance } from '../core'
import type { GameEvent, GameState } from '../core'
import { enemyTuning } from './enemy-tuning'
import type { Rule } from './step-result'
import type { GameTuning } from './tuning'

/**
 * Every enemy whose attack timer is due repels the player when the player is in its
 * reach and not already being pushed. The push sends the player out to
 * `repelDistance`; `physics` slides it there and ends it. At most one push starts
 * per step: the others wait at 0 and re-check the player then.
 */
export function createEnemyAttackRule(tuning: GameTuning): Rule {
  return (state: GameState, input) => {
    let player = state.player
    const events: GameEvent[] = []
    const enemies = state.enemies.map((enemy) => {
      const body = enemyTuning(tuning, enemy)
      const due = enemy.secondsUntilAttack - input.stepSeconds
      if (due > 0) return enemy.withSecondsUntilAttack(due)
      const inReach = distance(enemy.position, player.position) <= body.attackReach
      if (player.repel.kind === 'pushed' || !inReach) return enemy.withSecondsUntilAttack(0)
      player = player.withRepel({
        kind: 'pushed',
        from: enemy.position,
        distance: body.repelDistance,
      })
      events.push({ kind: 'player-repelled', enemyId: enemy.id, enemyKind: enemy.kind })
      return enemy.withSecondsUntilAttack(body.attackIntervalSeconds)
    })
    return { state: state.withPlayer(player).withEnemies(enemies), events }
  }
}
