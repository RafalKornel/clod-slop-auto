import { unchanged } from './step-result'
import type { Rule } from './step-result'

/** A lifetime this close to its end counts as over, so float error never adds a step. */
const LIFETIME_EPSILON = 1e-9

/**
 * Ages every subagent by this step and discards those whose time has run out, and those whose
 * Clod no longer exists. A frenzy ending, early or not, does not affect them.
 */
export function createSubagentRule(): Rule {
  return (state, input) => {
    if (state.subagents.length === 0) return unchanged(state)
    const subagents = state.subagents
      .map((subagent) => subagent.aged(input.stepSeconds))
      .filter(
        (subagent) =>
          subagent.remainingSeconds > LIFETIME_EPSILON && state.clodById(subagent.ownerId) !== null,
      )
    return unchanged(state.withSubagents(subagents))
  }
}
