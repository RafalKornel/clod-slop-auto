import type { ClodActivity, Vec2 } from '../core'

/**
 * The activity of a Clod that has run out of motivation, starting at its seat.
 * `secondsUntilTurn` is 0, so `physics` picks its first heading on the next step.
 */
export function startFleeing(seat: Vec2): ClodActivity {
  return { kind: 'fleeing', position: seat, heading: 0, secondsUntilTurn: 0 }
}
