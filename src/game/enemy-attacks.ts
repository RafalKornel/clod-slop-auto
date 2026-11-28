import { distance } from '../core'
import type { GameState } from '../core'
import { enemyTuning } from './enemy-tuning'
import type { Rule } from './step-result'
import type { GameTuning } from './tuning'

/**
 * The first enemy with the player in reach repels the player, unless a push is in progress or the
 * cooldown from the last one, shared by all enemies, is still running. The push sends the player
 * out to `repelDistance`; `physics` slides it there and ends it. A player already that far away is
 * not pushed, so a push never pulls the player in.
 */
export function createEnemyAttackRule(tuning: GameTuning): Rule {
  return (state: GameState, input) => {
    const cooldown = Math.max(0, state.player.repelCooldownSeconds - input.stepSeconds)
    const player = state.player.withRepelCooldown(cooldown)
    const cooled = state.withPlayer(player)
    if (cooldown > 0 || player.repel.kind === 'pushed') return { state: cooled, events: [] }
    for (const enemy of state.enemies) {
      const { attackReach, repelDistance } = enemyTuning(tuning, enemy)
      const apart = distance(enemy.position, player.position)
      if (apart > attackReach || apart >= repelDistance) continue
      const pushed = player
        .withRepel({ kind: 'pushed', from: enemy.position, distance: repelDistance })
        .withRepelCooldown(tuning.repelCooldownSeconds)
      return {
        state: state.withPlayer(pushed),
        events: [{ kind: 'player-repelled', enemyId: enemy.id, enemyKind: enemy.kind }],
      }
    }
    return { state: cooled, events: [] }
  }
}
