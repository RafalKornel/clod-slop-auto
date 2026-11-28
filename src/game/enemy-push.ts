import { distance, normalize, subtract } from '../core'
import type { Enemy, Vec2 } from '../core'
import type { EnemyTuning } from './tuning'

/** The direction a push goes in: away from the whip hit. Straight down when the hit is on the enemy's centre. */
function pushDirection(from: Vec2, at: Vec2): Vec2 {
  if (distance(from, at) === 0) return { x: 0, y: 1 }
  return normalize(subtract(at, from))
}

/**
 * Pushes an enemy that a whip hit did not defeat, away from `from` (the player). The distance is
 * the enemy's `pushDistance` times `pushScale` (the whip level's share). A spamming enemy stops
 * spamming and walks back to its Clod, and a DMCA agent at the TV walks back to its spot, once the
 * push is over. An enemy with `pushDistance` 0 is returned as it is.
 */
export function pushEnemy(enemy: Enemy, from: Vec2, body: EnemyTuning, pushScale: number): Enemy {
  if (body.pushDistance <= 0) return enemy
  const pushed = enemy.withPush({
    kind: 'pushed',
    origin: enemy.position,
    direction: pushDirection(from, enemy.position),
    distance: body.pushDistance * pushScale,
    duration: body.pushSeconds,
    elapsed: 0,
  })
  if (enemy.activity.kind === 'spamming') {
    return pushed.walkTo(enemy.position, enemy.activity.clodId)
  }
  if (enemy.activity.kind === 'at-tv') return pushed.walkToTv(enemy.position)
  return pushed
}
