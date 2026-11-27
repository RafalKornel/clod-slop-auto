import { describe, expect, it } from 'vitest'
import type { GameEvent } from '../core'
import { createFloaterStore } from './floater-store'
import { makeState, makeSubagent } from './test-fixtures'

const whipped = (tokensEarned: number, critical = false): GameEvent => ({
  kind: 'subagent-whipped',
  subagentId: 'subagent-1',
  ownerId: 'clod-1',
  tokensEarned,
  critical,
})

const state = makeState().withSubagents([makeSubagent()])

function popsFor(event: GameEvent, previous = state, current = state) {
  const store = createFloaterStore(() => 0, { tokens: 5, damage: 1, progress: 0.01 })
  store.record([event], previous, current, 0)
  return store.live(0)
}

describe('subagent hit numbers', () => {
  it('shows the tokens at the subagent', () => {
    expect(popsFor(whipped(1))).toMatchObject([
      { kind: 'tokens', text: '+1 T', anchor: { x: 150, y: 100 }, critical: false },
    ])
  })

  it('marks a critical hit', () => {
    expect(popsFor(whipped(3, true))).toMatchObject([{ text: '+3 T', critical: true }])
  })

  it('still shows a hit on a subagent gone from the current state', () => {
    expect(popsFor(whipped(1), state, state.withSubagents([]))).toHaveLength(1)
  })

  it('shows nothing for an unknown subagent', () => {
    const empty = state.withSubagents([])
    expect(popsFor(whipped(1), empty, empty)).toEqual([])
  })
})
