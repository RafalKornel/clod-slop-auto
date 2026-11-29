import type { Vec2 } from '../../core'

/** The pointer's push from the stick's centre, in radii, at most 1 long. */
export function stickOffset(center: Vec2, pointer: Vec2, radius: number): Vec2 {
  const x = (pointer.x - center.x) / radius
  const y = (pointer.y - center.y) / radius
  const length = Math.max(1, Math.hypot(x, y))
  return { x: x / length, y: y / length }
}
