import { describe, expect, it } from 'vitest'
import type { GameAction, GameState } from '../core'
import { createWhipRule } from './whip'
import { makeClod, makeInput, makeState } from './testing'
import { DEFAULT_GAME_TUNING } from './tuning'

const rule = createWhipRule(DEFAULT_GAME_TUNING)
const whip: GameAction = { kind: 'whip', aim: { kind: 'facing' } }

/** Runs the whip until the swing is over, so every sector edge has been swept. */
function swingToEnd(state: GameState): GameState {
  let current = rule(state, makeInput({ actions: [whip], stepSeconds: 0.05 })).state
  for (let i = 0; i < 40; i += 1) {
    current = rule(current, makeInput({ actions: [], stepSeconds: 0.05 })).state
  }
  return current
}

describe('whip and fleeing Clods', () => {
  it('hits a fleeing Clod where it is, not at its seat', () => {
    // The seat is at (100, 100). The Clod has run to (100, 70): still in reach of
    // the player at (100, 140) (range 56 plus half the 40 hit box), but not the seat's box.
    const fleeing = makeClod({
      motivation: 0,
      activity: { kind: 'fleeing', position: { x: 100, y: 70 }, heading: 0, secondsUntilTurn: 1 },
    })
    const state = makeState({ clods: [fleeing] })
    const after = swingToEnd(state)
    const clod = after.clods[0]
    // Hit where it ran: it now walks back to its seat (it is not put back at the desk).
    expect(clod?.activity).toEqual({ kind: 'returning', position: { x: 100, y: 70 } })
    expect(after.tokens).toBeGreaterThan(0)
  })

  it('leaves a fleeing Clod that is out of the sweep alone', () => {
    const fleeing = makeClod({
      motivation: 0,
      activity: { kind: 'fleeing', position: { x: 300, y: 250 }, heading: 0, secondsUntilTurn: 1 },
    })
    const state = makeState({ clods: [fleeing] })
    const after = swingToEnd(state)
    expect(after.clods[0]?.activity).toEqual(fleeing.activity)
    expect(after.tokens).toBe(0)
  })
})
