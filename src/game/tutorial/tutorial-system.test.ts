import { describe, expect, it } from 'vitest'
import { TUTORIAL_OFF } from '../../core'
import type { GameAction, GameState, System } from '../../core'
import { makeInput, makeState } from '../testing'
import { DEFAULT_GAME_TUNING } from '../tuning'
import { cardAt } from './advance'
import { createTutorialSystem } from './tutorial-system'

/** A system that counts its runs in the token count and records the actions it got. */
function spy(tokens: number, got: GameAction[]): System {
  return (state, input) => {
    got.push(...input.actions)
    return { state: state.earn(tokens), events: [] }
  }
}

function run(state: GameState, actions: GameAction[]) {
  const got: GameAction[] = []
  const system = createTutorialSystem(spy(1, got), spy(100, got), DEFAULT_GAME_TUNING)
  return { state: system(state, makeInput({ actions })).state, got }
}

const ACTIONS: GameAction[] = [
  { kind: 'whip', aim: { kind: 'facing' } },
  { kind: 'move', direction: { x: 1, y: 0 } },
]

function withCard(number: number): GameState {
  const card = cardAt('welcome', number, { kind: 'clod', clodId: 'clod-1' })
  const waits = { dmcaReadySeconds: 0, fleeSeconds: 0, returnSeconds: 0, pauseSeconds: 0 }
  return makeState({ tutorial: { kind: 'on', seen: [], card, waits } })
}

describe('createTutorialSystem', () => {
  it('runs the game when the tutorial is off', () => {
    const result = run(makeState({ tutorial: TUTORIAL_OFF }), ACTIONS)
    expect(result.state.tokens).toBe(1)
    expect(result.got).toEqual(ACTIONS)
  })

  it('only lets the player walk while a card explains', () => {
    const result = run(withCard(1), ACTIONS)
    expect(result.state.tokens).toBe(100)
    expect(result.got.map((action) => action.kind)).toEqual(['move'])
  })

  it('passes every action to the frozen game during a task', () => {
    const result = run(withCard(4), ACTIONS)
    expect(result.state.tokens).toBe(100)
    expect(result.got).toEqual(ACTIONS)
  })
})
