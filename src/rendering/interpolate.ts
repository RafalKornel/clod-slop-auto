import type { Enemy, GameState, Subagent, Vec2 } from '../core'

function lerp(from: number, to: number, alpha: number): number {
  return from + (to - from) * alpha
}

function lerpPoint(from: Vec2, to: Vec2, alpha: number): Vec2 {
  return { x: lerp(from.x, to.x, alpha), y: lerp(from.y, to.y, alpha) }
}

function interpolateEnemy(previous: GameState, current: Enemy, alpha: number): Enemy {
  const before = previous.enemyById(current.id)
  if (before === null) return current
  return current.movedTo(lerpPoint(before.position, current.position, alpha))
}

/** Blends subagent positions. Looks them up by id once, as there can be hundreds. */
function interpolateSubagents(previous: GameState, current: GameState, alpha: number): readonly Subagent[] {
  const before = new Map(previous.subagents.map((subagent) => [subagent.id, subagent.position]))
  return current.subagents.map((subagent) => {
    const from = before.get(subagent.id)
    if (from === undefined) return subagent
    return subagent.movedTo(lerpPoint(from, subagent.position, alpha), subagent.target)
  })
}

/**
 * State to draw between two simulation steps. Only positions of moving things
 * (player, enemies, subagents) are blended; everything else comes from `current`.
 * Enemies and subagents that did not exist in `previous` are drawn where they are.
 */
export function interpolateState(
  previous: GameState,
  current: GameState,
  alpha: number,
): GameState {
  const player = current.player.movedTo(
    lerpPoint(previous.player.position, current.player.position, alpha),
    current.player.facing,
    current.player.motion,
  )
  return current
    .withPlayer(player)
    .withEnemies(current.enemies.map((enemy) => interpolateEnemy(previous, enemy, alpha)))
    .withSubagents(interpolateSubagents(previous, current, alpha))
}
