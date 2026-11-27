import { describe, expect, it } from 'vitest'
import { Office } from '../core'
import type { Clod, GameState, RandomSource } from '../core'
import { hitSubagent } from './subagent-hit'
import { makeClod, makePlayer, makeState, makeSubagent } from './testing'
import { DEFAULT_GAME_TUNING as tuning } from './tuning'

const FRENZIED = { kind: 'frenzied', remainingSeconds: 6 } as const
const CRITICAL: RandomSource = () => 0
const PLAIN: RandomSource = () => 0.99

/** A random source that returns `values` in turn, then 0.99. */
function draws(...values: readonly number[]): RandomSource {
  let next = 0
  return () => {
    const value = values[next] ?? 0.99
    next += 1
    return value
  }
}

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

  it('ignores the tier', () => {
    expect(hit(makeClod({ tier: 'ultra' }), PLAIN).state.tokens).toBe(200)
  })

  it('multiplies by the whip level and the owner tier, not the office', () => {
    const owner = makeClod()
    const base = makeState({ clods: [owner], subagents: [sonnet], player: makePlayer({ whipLevel: 2 }) })
    const state = base.withOffice(new Office({ ...base.office, level: 3 }))
    expect(hit(owner, PLAIN, state, 2).state.tokens).toBe(9)
    expect(hit(makeClod({ tier: 'pro' }), PLAIN, undefined, 0).state.tokens).toBe(40)
  })

  it('scales the critical by the whip level', () => {
    const { clodTokens, whipLevelMod } = tuning.critical
    const result = hit(makeClod(), CRITICAL, undefined, 4)
    expect(result.events[0]).toMatchObject({
      tokensEarned: Math.round(clodTokens.multiplier * (1 + 4 * whipLevelMod.multiplierPerStep)),
    })
  })

  it('pays whole tokens, rounding a fractional critical', () => {
    const { clodTokens, whipLevelMod } = tuning.critical
    const raw = clodTokens.multiplier * (1 + whipLevelMod.multiplierPerStep)
    const result = hit(makeClod(), CRITICAL, undefined, 1)
    expect(result.events[0]).toMatchObject({ tokensEarned: Math.round(raw) })
    expect(result.state.tokens).toBe(Math.round(raw))
  })

  it('pays at least 1 token for the smallest model and leaves the remainder alone', () => {
    const owner = makeClod()
    const haiku = makeSubagent({ model: 'haiku' })
    const state = makeState({ clods: [owner], subagents: [haiku], tokenRemainder: 0.1 })
    const result = hitSubagent(state, haiku, owner, tuning, 0, PLAIN)
    expect(result.state.tokens).toBe(1)
    expect(result.state.tokenRemainder).toBe(0.1)
  })

  it('spawns no other subagent with recursion off', () => {
    const result = hit(makeClod({ tier: 'ultra', frenzy: FRENZIED }), CRITICAL)
    expect(result.spawnedIds).toEqual([])
    expect(result.state.subagents).toHaveLength(1)
  })

  describe('with recursion on', () => {
    const recursive = (owner: Clod) =>
      makeState({ clods: [owner], subagents: [sonnet], recursiveSubagents: true, nextEntityNumber: 9 })

    it('spawns one for the same Clod where the hit one is, while frenzied, under the chance', () => {
      const owner = makeClod({ tier: 'ultra', frenzy: FRENZIED })
      const result = hit(owner, CRITICAL, recursive(owner))
      expect(result.spawnedIds).toEqual(['subagent-9'])
      expect(result.state.subagents[1]).toMatchObject({ ownerId: 'clod-1', position: sonnet.position, target: sonnet.position })
      expect(result.events.map((event) => event.kind)).toEqual(['subagent-whipped', 'subagent-spawned'])
    })

    it('a non-critical hit can spawn: the critical roll misses, then the spawn roll hits', () => {
      const owner = makeClod({ tier: 'ultra', frenzy: FRENZIED })
      // Critical roll (0.99, no), spawn roll (0.1, under 0.2), model pick (0.5).
      const result = hit(owner, draws(0.99, 0.1, 0.5), recursive(owner))
      expect(result.spawnedIds).toEqual(['subagent-9'])
      expect(result.events[0]).toMatchObject({ critical: false })
    })

    it('a critical hit can fail to spawn: it still pays the critical, and the spawn roll misses', () => {
      const owner = makeClod({ tier: 'ultra', frenzy: FRENZIED })
      // Critical roll (0, yes), spawn roll (0.99, no).
      const result = hit(owner, draws(0, 0.99), recursive(owner))
      expect(result.spawnedIds).toEqual([])
      expect(result.events[0]).toMatchObject({ critical: true })
      expect(result.events[0]).toMatchObject({
        tokensEarned:
          tuning.frenzy.whipMultiplier * tuning.critical.clodTokens.multiplier * tuning.tiers.ultra.bonusMultiplier,
      })
    })

    it('reads the spawn roll after the critical roll, and only while frenzied and recursive', () => {
      const owner = makeClod({ tier: 'ultra', frenzy: FRENZIED })
      let calls = 0
      const count = () => {
        calls += 1
        return 0.99
      }
      hit(owner, count, recursive(owner))
      expect(calls).toBe(2)
      calls = 0
      hit(makeClod({ tier: 'ultra' }), count, recursive(owner))
      expect(calls).toBe(1)
      calls = 0
      hit(owner, count)
      expect(calls).toBe(1)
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
      const limited = { ...tuning, subagents: { ...tuning.subagents, limitAlive: true } }
      expect(hitSubagent(state, sonnet, owner, limited, 0, CRITICAL).spawnedIds).toEqual([])
    })
  })
})
