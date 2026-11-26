import type { Vec2 } from '../math/vec2'
import type { Clod } from './clod'

/**
 * Where a Clod is in the office: its own position while fleeing or walking back,
 * otherwise its desk's seat.
 */
export function clodPosition(clod: Clod, seat: Vec2): Vec2 {
  const { activity } = clod
  return activity.kind === 'fleeing' || activity.kind === 'returning' ? activity.position : seat
}
