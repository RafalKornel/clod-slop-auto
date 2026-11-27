import { act, done } from './controller'
import type { Controller } from './controller'
import { directionTo } from './navigate'
import { approach } from './targets'
import type { WalkTarget } from './targets'

/** Walks to a target and stops in range of it. */
export function walkController(target: WalkTarget, range: number): Controller {
  return (state) => {
    const found = approach(state, target, range)
    if (found.kind === 'missing') return done('unknown-target')
    if (found.arrived) return done('completed')
    return act([{ kind: 'move', direction: directionTo(state, found.goal) }])
  }
}
