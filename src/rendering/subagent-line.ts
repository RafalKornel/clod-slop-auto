import { MODEL_ORDER } from '../core'
import type { Subagent } from '../core'
import { modelLetter } from './names'
import type { ModelLimits } from './render-config'

/**
 * A Clod's alive subagents against the most it can have, smallest model first, for example
 * "H 2/12  S 0/6  O 1/2  F 0/1". Models it cannot have are left out; empty when it can have none.
 */
export function subagentLine(alive: readonly Subagent[], limits: ModelLimits): string {
  return MODEL_ORDER.filter((model) => limits[model] > 0)
    .map((model) => {
      const count = alive.filter((subagent) => subagent.model === model).length
      return `${modelLetter(model)} ${count}/${limits[model]}`
    })
    .join('  ')
}
