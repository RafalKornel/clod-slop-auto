import { describe, expect, it } from 'vitest'
import type { GameState } from '../core'
import { createSubagentRule } from './subagents'
import { makeClod, makeInput, makeState, makeSubagent } from './testing'

const rule = createSubagentRule()

function run(state: GameState, steps: number, stepSeconds = 1 / 60): GameState {
  let current = state
  for (let i = 0; i < steps; i += 1) current = rule(current, makeInput({ stepSeconds })).state
  return current
}

describe('subagent rule', () => {
  it('ages every subagent by the step', () => {
    const state = makeState({
      subagents: [makeSubagent({ remainingSeconds: 3 }), makeSubagent({ id: 'subagent-2', remainingSeconds: 5 })],
    })
    expect(run(state, 1, 0.5).subagents.map((subagent) => subagent.remainingSeconds)).toEqual([2.5, 4.5])
  })

  it('removes a subagent exactly when its lifetime runs out, despite float error', () => {
    const state = makeState({ subagents: [makeSubagent({ remainingSeconds: 3 })] })
    expect(run(state, 179).subagents).toHaveLength(1)
    expect(run(state, 180).subagents).toEqual([])
  })

  it('removes only those that ran out', () => {
    const state = makeState({
      subagents: [makeSubagent({ remainingSeconds: 0.1 }), makeSubagent({ id: 'subagent-2', remainingSeconds: 1 })],
    })
    expect(run(state, 1, 0.5).subagents.map((subagent) => subagent.id)).toEqual(['subagent-2'])
  })

  it('keeps them when the frenzy is over', () => {
    for (const frenzy of [
      { kind: 'calm' },
      { kind: 'cooling-down', remainingSeconds: 6 },
    ] as const) {
      const state = makeState({ clods: [makeClod({ frenzy })], subagents: [makeSubagent()] })
      expect(run(state, 1).subagents).toHaveLength(1)
    }
  })

  it('removes subagents whose Clod no longer exists', () => {
    const state = makeState({
      subagents: [makeSubagent({ ownerId: 'clod-9' }), makeSubagent({ id: 'subagent-2' })],
    })
    expect(run(state, 1).subagents.map((subagent) => subagent.id)).toEqual(['subagent-2'])
  })

  it('leaves a state without subagents untouched', () => {
    const state = makeState()
    expect(rule(state, makeInput())).toEqual({ state, events: [] })
  })
})
