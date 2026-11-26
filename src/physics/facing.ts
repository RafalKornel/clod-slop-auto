import type { Direction, Vec2 } from '../core'

/** Facing for a move direction. Diagonals favour left/right. Zero keeps `current`. */
export function facingFor(direction: Vec2, current: Direction): Direction {
  if (direction.x === 0 && direction.y === 0) return current
  if (Math.abs(direction.x) >= Math.abs(direction.y)) {
    return direction.x < 0 ? 'left' : 'right'
  }
  return direction.y < 0 ? 'up' : 'down'
}
