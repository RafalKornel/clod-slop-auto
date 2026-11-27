import { describe, expect, it } from 'vitest'
import type { Clod, GameState, RandomSource } from '../core'
import { hitSubagent } from './subagent-hit'
import { makeClod, makeState, makeSubagent } from './testing'
import { DEFAULT_GAME_TUNING as tuning } from './tuning'

const FRENZIED = { kind: 'frenzied', remainingSeconds: 6 } as const
const CRITICAL: RandomSource = () => 0
const PLAIN: RandomSource = () => 0.99

const sonnet = makeSubagent({ model: 'sonnet', position: { x: 12, y: 34 } })

function hit(
  owner: Clod,
  random: RandomSource,
  state: GameState = makeState({ clods: [owner], subagents: [sonnet] }),
  whipSteps = 0,
) {
  return hitSubagent(state, sonnet, owner, tuning, whipSteps, random)
}

describe('hitSubagent', () => {
  it('pays the model\'s hit tokens and leaves the subagent as it was', () => {
    const result = hit(makeClod(), PLAIN)
    expect(result.state.tokens).toBe(1)
    expect(result.state.subagents).toEqual([sonnet])
    expect(result.events).toEqual([
      { kind: 'subagent-whipped', subagentId: sonnet.id, ownerId: 'clod-1', tokensEarned: 1, critical: false },
    ])
  })

  it('multiplies by frenzy and by a critical', () => {
    const frenzied = makeClod({ frenzy: FRENZIED })
    const { multiplier } = tuning.critical.clodTokens
    expect(hit(frenzied, PLAIN).state.tokens).toBe(tuning.frenzy.whipMultiplier)
    expect(hit(makeClod(), CRITICAL).state.tokens).toBe(multiplier)
    expect(hit(frenzied, CRITICAL).state.tokens).toBe(tuning.frenzy.whipMultiplier * multiplier)
  })

  it('ignores the tier and the whip level table', () => {
    expect(hit(makeClod({ tier: 'ultra' }), PLAIN, undefined, 4).state.tokens).toBe(1)
  })

  it('scales the critical by the whip level', () => {
    const { clodTokens, whipLevelMod } = tuning.critical
    const result = hit(makeClod(), CRITICAL, undefined, 4)
    expect(result.events[0]).toMatchObject({
      tokensEarned: clodTokens.multiplier * (1 + 4 * whipLevelMod.multiplierPerStep),
    })
  })

  it('keeps fractions until they make a whole token', () => {
    const owner = makeClod()
    const haiku = makeSubagent({ model: 'haiku' })
    let state = makeState({ clods: [owner], subagents: [haiku], tokenRemainder: 0.1 })
    const paid: number[] = []
    for (let i = 0; i < 4; i += 1) {
      const result = hitSubagent(state, haiku, owner, tuning, 0, PLAIN)
      expect(result.events[0]).toMatchObject({ tokensEarned: 0.25 })
      state = result.state
      paid.push(state.tokens)
    }
    expect(paid).toEqual([0, 0, 0, 1])
    expect(state.tokenRemainder).toBeCloseTo(0.1, 9)
  })

  it('spawns no other subagent with recursion off', () => {
    const result = hit(makeClod({ tier: 'ultra', frenzy: FRENZIED }), CRITICAL)
    expect(result.spawnedIds).toEqual([])
    expect(result.state.subagents).toHaveLength(1)
  })

  describe('with recursion on', () => {
    const recursive = (owner: Clod) =>
      makeState({ clods: [owner], subagents: [sonnet], recursiveSubagents: true, nextEntityNumber: 9 })

    it('spawns one for the same Clod where the hit one is, on a critical while frenzied', () => {
      const owner = makeClod({ tier: 'ultra', frenzy: FRENZIED })
      const result = hit(owner, CRITICAL, recursive(owner))
      expect(result.spawnedIds).toEqual(['subagent-9'])
      expect(result.state.subagents[1]).toMatchObject({ ownerId: 'clod-1', position: sonnet.position, target: sonnet.position })
      expect(result.events.map((event) => event.kind)).toEqual(['subagent-whipped', 'subagent-spawned'])
    })

    it('needs a critical', () => {
      const owner = makeClod({ tier: 'ultra', frenzy: FRENZIED })
      expect(hit(owner, PLAIN, recursive(owner)).spawnedIds).toEqual([])
    })

    it('needs the Clod to be frenzied', () => {
      for (const owner of [
        makeClod({ tier: 'ultra' }),
        makeClod({ tier: 'ultra', frenzy: { kind: 'cooling-down', remainingSeconds: 3 } }),
      ]) {
        expect(hit(owner, CRITICAL, recursive(owner)).spawnedIds).toEqual([])
      }
    })

    it('spawns nothing without a free slot', () => {
      // A free Clod has no sonnet slot, and its one haiku slot is taken.
      const owner = makeClod({ frenzy: FRENZIED })
      const state = recursive(owner).addSubagent(makeSubagent({ id: 'subagent-5', model: 'haiku' }))
      expect(hit(owner, CRITICAL, state).spawnedIds).toEqual([])
    })
  })
})
