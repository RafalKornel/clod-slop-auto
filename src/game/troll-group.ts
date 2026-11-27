import { clamp } from '../core'
import type { Rect, Vec2 } from '../core'

/**
 * Where troll `index` of a group of `count` stands at the entrance: the group is
 * side by side along x, `spacing` apart, centred on `entrance` (one troll stands
 * exactly on it). The spot is kept inside `room` for a troll of `radius`.
 */
export function groupPosition(
  entrance: Vec2,
  index: number,
  count: number,
  spacing: number,
  radius: number,
  room: Rect,
): Vec2 {
  const offset = (index - (count - 1) / 2) * spacing
  return {
    x: clamp(entrance.x + offset, room.x + radius, room.x + room.width - radius),
    y: clamp(entrance.y, room.y + radius, room.y + room.height - radius),
  }
}
