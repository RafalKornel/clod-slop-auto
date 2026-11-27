import { describe, expect, it } from 'vitest'
import { subagentLine } from './subagent-line'
import { TEST_SUBAGENT_LIMITS, makeSubagent } from './test-fixtures'

describe('subagentLine', () => {
  it('counts the alive subagents of each model against its limit, smallest first', () => {
    const alive = [
      makeSubagent({ id: 'subagent-1', model: 'opus' }),
      makeSubagent({ id: 'subagent-2' }),
      makeSubagent({ id: 'subagent-3' }),
    ]
    expect(subagentLine(alive, TEST_SUBAGENT_LIMITS.ultra, true)).toBe('H 2/12  S 0/6  O 1/2  F 0/1')
  })

  it('leaves out models with a limit of 0', () => {
    expect(subagentLine([], TEST_SUBAGENT_LIMITS.pro, true)).toBe('H 0/3  S 0/1')
  })

  it('is empty when no model is allowed', () => {
    expect(subagentLine([], { haiku: 0, sonnet: 0, opus: 0, fable: 0 }, true)).toBe('')
  })

  it('shows only the counts when there is no limit', () => {
    const alive = [makeSubagent({ id: 'subagent-1' }), makeSubagent({ id: 'subagent-2' })]
    expect(subagentLine(alive, TEST_SUBAGENT_LIMITS.pro, false)).toBe('H 2  S 0')
  })
})
