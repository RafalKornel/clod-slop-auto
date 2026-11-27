import { MODEL_ORDER } from '../core'
import type { ModelKind, Subagent } from '../core'

export type SubagentCounts = {
  readonly total: number
  readonly perModel: Readonly<Record<ModelKind, number>>
}

/** How many subagents are alive, in all and of each model. */
export function countSubagents(subagents: readonly Subagent[]): SubagentCounts {
  const perModel: Record<ModelKind, number> = { haiku: 0, sonnet: 0, opus: 0, fable: 0 }
  for (const subagent of subagents) perModel[subagent.model] += 1
  return { total: subagents.length, perModel }
}

/** For example "Alive: 3 (haiku 2, sonnet 0, opus 1, fable 0)". */
export function subagentCountLabel(counts: SubagentCounts): string {
  const parts = MODEL_ORDER.map((model) => `${model} ${counts.perModel[model]}`)
  return `Alive: ${counts.total} (${parts.join(', ')})`
}
