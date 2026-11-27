import { describe, expect, it } from 'vitest'
import type { GameEvent, GameState } from '../../core'
import { createOfficeState } from '../../scenes'
import { noticesOf } from './notices'

function record(previous: GameState, current: GameState, events: readonly GameEvent[]) {
  return { time: 1, previous, current, events }
}

describe('noticesOf', () => {
  const state = createOfficeState()

  it('drops routine events and keeps important ones', () => {
    const events: GameEvent[] = [
      { kind: 'clod-income', clodId: 'clod-1', tokens: 0.1, seconds: 0.1 },
      { kind: 'clod-progressed', clodId: 'clod-1', share: 0.1, critical: false },
      { kind: 'enemy-hit', enemyId: 'enemy-1', enemyKind: 'troll', damage: 1, critical: false },
      { kind: 'purchase-rejected', reason: 'not-enough-tokens' },
    ]
    expect(noticesOf(record(state, state, events))).toEqual([events[3]])
  })

  it('reports a Clod changing status', () => {
    const fleeing = state.withClods(state.clods.map((clod) => clod.startFleeing({ x: 1, y: 1 })))
    expect(noticesOf(record(state, fleeing, []))).toEqual([
      { kind: 'clod-status', clodId: 'clod-1', from: 'working', to: 'fleeing' },
    ])
  })
})
