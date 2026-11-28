import { distance, type Office, type Vec2 } from '../core'

/** Distance between the points checked along the line. Thinner than any wall or body. */
const SAMPLE_STEP = 2

/**
 * How far a body of `radius` gets on the straight line from `from` (where it fits) towards `to`
 * before it would touch a wall or leave the floor: `to` itself when the whole line is clear,
 * otherwise the last clear point checked before the first blocked one (`from` at worst).
 */
export function clearReach(from: Vec2, to: Vec2, radius: number, office: Office): Vec2 {
  const steps = Math.ceil(distance(from, to) / SAMPLE_STEP)
  let last = from
  for (let index = 1; index <= steps; index += 1) {
    const point = index === steps
      ? to
      : { x: from.x + ((to.x - from.x) * index) / steps, y: from.y + ((to.y - from.y) * index) / steps }
    if (!office.isClear(point, radius)) return last
    last = point
  }
  return to
}
