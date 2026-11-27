import { clamp } from '../core'
import type { Rect, Vec2 } from '../core'

/**
 * Where a DMCA agent of `radius` coming from `from` stands: beside the TV, on the side it comes
 * from (the right side when it is exactly in line with the TV's centre), `gap` between its body
 * and the TV, level with the TV's bottom edge. The spot is kept inside `room` for the body.
 */
export function dmcaStandPoint(
  from: Vec2,
  radius: number,
  tv: Rect,
  gap: number,
  room: Rect,
): Vec2 {
  const onLeft = from.x < tv.x + tv.width / 2
  const x = onLeft ? tv.x - radius - gap : tv.x + tv.width + radius + gap
  return {
    x: clamp(x, room.x + radius, room.x + room.width - radius),
    y: clamp(tv.y + tv.height, room.y + radius, room.y + room.height - radius),
  }
}
