import { ZERO } from '../core'
import type { Vec2 } from '../core'

/** Offsets shorter than this share of the stick's radius do not move. */
export const STICK_DEAD_ZONE = 0.25

/** Eight directions, the same ones the movement keys can make. */
const SECTOR = Math.PI / 4

/** -1, 0 or 1. Never -0. */
function axis(value: number): number {
  return Math.round(value) || 0
}

/**
 * The movement keys a stick push stands for. `offset` is in stick radii from the centre. Past the
 * dead zone it snaps to the nearest of eight directions, with axes of -1, 0 or 1 like two keys held.
 */
export function stickDirection(offset: Vec2): Vec2 {
  if (Math.hypot(offset.x, offset.y) < STICK_DEAD_ZONE) return ZERO
  const angle = Math.round(Math.atan2(offset.y, offset.x) / SECTOR) * SECTOR
  return { x: axis(Math.cos(angle)), y: axis(Math.sin(angle)) }
}
