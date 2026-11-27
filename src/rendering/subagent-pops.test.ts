import { describe, expect, it } from 'vitest'
import type { GameEvent } from '../core'
import { createFloaterStore } from './floater-store'
import { tokenAmount } from './subagent-pops'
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

describe('tokenAmount', () => {
  it('shows up to 2 decimals without trailing zeros', () => {
    expect([0.25, 3, 1.5, 0.1 + 0.2, 2.999].map(tokenAmount)).toEqual(['0.25', '3', '1.5', '0.3', '3'])
  })
})

describe('subagent hit numbers', () => {
  it('shows the tokens at the subagent', () => {
    expect(popsFor(whipped(0.25))).toMatchObject([
      { kind: 'tokens', text: '+0.25 T', anchor: { x: 150, y: 100 }, critical: false },
    ])
  })

  it('marks a critical hit', () => {
    expect(popsFor(whipped(3, true))).toMatchObject([{ text: '+3 T', critical: true }])
  })

  it('still shows a hit on a subagent gone from the current state', () => {
    expect(popsFor(whipped(1), state, state.withSubagents([]))).toHaveLength(1)
  })

  it('shows nothing for an unknown subagent or an amount that reads as 0', () => {
    const empty = state.withSubagents([])
    expect(popsFor(whipped(1), empty, empty)).toEqual([])
    expect(popsFor(whipped(0.001))).toEqual([])
  })
})
