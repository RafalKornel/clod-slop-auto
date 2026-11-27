import { describe, expect, it } from 'vitest'
import { subagentTokensPerSecond } from './subagent-rate'
import { makeState, makeSubagent } from './testing'
import { DEFAULT_GAME_TUNING as tuning } from './tuning'

describe('subagentTokensPerSecond', () => {
  it('sums the rates of the Clod\'s own subagents', () => {
    const state = makeState({
      subagents: [
        makeSubagent({ id: 'subagent-1', model: 'haiku' }),
        makeSubagent({ id: 'subagent-2', model: 'opus' }),
        makeSubagent({ id: 'subagent-3', model: 'fable', ownerId: 'clod-2' }),
      ],
    })
    expect(subagentTokensPerSecond(state, 'clod-1', tuning)).toBe(3.25)
  })

  it('is zero without subagents', () => {
    expect(subagentTokensPerSecond(makeState(), 'clod-1', tuning)).toBe(0)
  })
})
