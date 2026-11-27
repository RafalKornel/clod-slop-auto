import { MODEL_ORDER } from '../core'
import type { Subagent } from '../core'
import { modelLetter } from './names'
import type { ModelLimits } from './render-config'

/**
 * A Clod's alive subagents, smallest model first. With `limited`, each is shown against the most
 * it can have, for example "H 2/12  S 0/6"; otherwise only the count, for example "H 14  S 3".
 * Models it cannot spawn are left out; empty when it can spawn none.
 */
export function subagentLine(
  alive: readonly Subagent[],
  limits: ModelLimits,
  limited: boolean,
): string {
  return MODEL_ORDER.filter((model) => limits[model] > 0)
    .map((model) => {
      const count = alive.filter((subagent) => subagent.model === model).length
      const shown = limited ? `${count}/${limits[model]}` : `${count}`
      return `${modelLetter(model)} ${shown}`
    })
    .join('  ')
}
