import { describe, expect, it } from 'vitest'
import { Player } from '../core'
import type { GameState } from '../core'
import { createGameSystem } from './game-system'
import { makeClod, makeInput, makeState, TEST_OFFICE_LEVELS } from './testing'
import { DEFAULT_GAME_TUNING } from './tuning'

const system = createGameSystem(DEFAULT_GAME_TUNING, TEST_OFFICE_LEVELS)

describe('game system', () => {
  it('lets an idle Clod drain, flee and stall progress until whipped', () => {
    let state: GameState = makeState({ clods: [makeClod({ motivation: 0.05 })] })
    for (let i = 0; i < 60; i += 1) {
      state = system(state, makeInput({ stepSeconds: 0.1 })).state
    }
    expect(state.clods[0]?.activity.kind).toBe('fleeing')
    const stalled = state.progress.completion
    state = system(state, makeInput({ stepSeconds: 1 })).state
    expect(state.progress.completion).toBe(stalled)

    const cracked = system(
      state,
      makeInput({ actions: [{ kind: 'whip', aim: { kind: 'facing' } }] }),
    )
    // The facing whip reaches the seat only once the sweep passes it, at the end of the swing.
    const whipped = system(cracked.state, makeInput({ stepSeconds: DEFAULT_GAME_TUNING.whip.swingSeconds }))
    expect(whipped.state.clods[0]?.activity.kind).toBe('working')
    expect(whipped.events).toContainEqual(
      expect.objectContaining({ kind: 'clod-whipped', tokensEarned: 10 }),
    )
  })

  it('whips and buys in one step in a sensible order', () => {
    // At (140, 125) both desks are within interaction range (and the whip still reaches desk 1).
    const base = makeState({ tokens: 12, clods: [makeClod({ motivation: 0.1 })] })
    const state = base.withPlayer(new Player({ ...base.player, position: { x: 140, y: 125 } }))
    const result = system(
      state,
      makeInput({
        actions: [{ kind: 'whip', aim: { kind: 'point', target: { x: 100, y: 100 } } }, { kind: 'buy-clod', deskId: 'desk-2' }],
      }),
    )
    // Purchase runs first with 12 tokens (price 20), so it is rejected.
    expect(result.events).toContainEqual({
      kind: 'purchase-rejected',
      reason: 'not-enough-tokens',
    })
    // The sweep reaches desk 1's seat at the end of the swing.
    const swung = system(result.state, makeInput({ stepSeconds: DEFAULT_GAME_TUNING.whip.swingSeconds }))
    expect(swung.state.tokens).toBe(12 + 9)
  })

  it('does not pay a Clod that runs out of motivation this step', () => {
    const state = makeState({ clods: [makeClod({ motivation: 0.05 })] })
    const result = system(state, makeInput({ stepSeconds: 1 }))
    expect(result.state.clods[0]?.activity.kind).toBe('fleeing')
    expect(result.state.tokens).toBe(0)
    expect(result.state.tokenRemainder).toBe(0)
  })

  it('does not mutate its input', () => {
    const state = makeState()
    const copy = structuredClone(state)
    system(state, makeInput())
    expect(state).toEqual(copy)
  })
})
