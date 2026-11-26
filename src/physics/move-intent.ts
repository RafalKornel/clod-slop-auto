import {
  ZERO,
  add,
  length,
  normalize,
  type GameAction,
  type Vec2,
} from '../core'

/** Sums this step's move actions. The result has length 0 to 1, so diagonals are not faster. */
export function moveIntent(actions: readonly GameAction[]): Vec2 {
  let total = ZERO
  for (const action of actions) {
    if (action.kind === 'move') total = add(total, action.direction)
  }
  return length(total) > 1 ? normalize(total) : total
}
