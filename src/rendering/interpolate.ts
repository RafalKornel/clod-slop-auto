import type { GameState, Troll, Vec2 } from '../core'

function lerp(from: number, to: number, alpha: number): number {
  return from + (to - from) * alpha
}

function lerpPoint(from: Vec2, to: Vec2, alpha: number): Vec2 {
  return { x: lerp(from.x, to.x, alpha), y: lerp(from.y, to.y, alpha) }
}

function interpolateTroll(previous: readonly Troll[], current: Troll, alpha: number): Troll {
  const before = previous.find((troll) => troll.id === current.id)
  if (before === undefined) return current
  return { ...current, position: lerpPoint(before.position, current.position, alpha) }
}

/**
 * State to draw between two simulation steps. Only positions of moving things
 * (player, trolls) are blended; everything else comes from `current`.
 * Trolls that did not exist in `previous` are drawn where they are.
 */
export function interpolateState(
  previous: GameState,
  current: GameState,
  alpha: number,
): GameState {
  return {
    ...current,
    player: {
      ...current.player,
      position: lerpPoint(previous.player.position, current.player.position, alpha),
    },
    trolls: current.trolls.map((troll) => interpolateTroll(previous.trolls, troll, alpha)),
  }
}
