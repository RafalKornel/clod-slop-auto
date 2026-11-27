import { describe, expect, it } from 'vitest'
import { Subagent } from '../core'
import type { ModelKind } from '../core'
import { countSubagents, subagentCountLabel } from './subagent-count-model'

function makeSubagent(number: number, model: ModelKind): Subagent {
  return new Subagent({
    id: `subagent-${number}`,
    ownerId: 'clod-1',
    model,
    position: { x: 0, y: 0 },
    target: { x: 0, y: 0 },
    remainingSeconds: 3,
  })
}

describe('countSubagents', () => {
  it('counts none', () => {
    expect(countSubagents([])).toEqual({ total: 0, perModel: { haiku: 0, sonnet: 0, opus: 0, fable: 0 } })
  })

  it('counts in all and per model', () => {
    const counts = countSubagents([makeSubagent(1, 'haiku'), makeSubagent(2, 'opus'), makeSubagent(3, 'haiku')])
    expect(counts).toEqual({ total: 3, perModel: { haiku: 2, sonnet: 0, opus: 1, fable: 0 } })
    expect(subagentCountLabel(counts)).toBe('Alive: 3 (haiku 2, sonnet 0, opus 1, fable 0)')
  })
})
