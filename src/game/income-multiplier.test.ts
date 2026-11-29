import { describe, expect, it } from 'vitest'
import type { Clod } from '../core'
import { defeatMultiplier, globalMultiplier } from './income-multiplier'
import { makeClod, makePlayer, makeState } from './testing'
import { DEFAULT_GAME_TUNING } from './tuning'

const { income, tiers } = DEFAULT_GAME_TUNING

function at(whipLevel: number, clods: readonly Clod[] = []) {
  return makeState({ player: makePlayer({ whipLevel }), clods })
}

describe('globalMultiplier', () => {
  it('is 1 at the start', () => {
    expect(globalMultiplier(at(0), income)).toBe(1)
  })

  it('is the whip level alone: the office does not multiply income', () => {
    expect(globalMultiplier(at(2), income)).toBe(9)
    expect(globalMultiplier(at(4), income)).toBe(81)
  })

  it('keeps the last value above the list', () => {
    expect(globalMultiplier(at(9), income)).toBe(243)
  })
})

describe('defeatMultiplier', () => {
  it('is 1 with no Clods and the starting whip', () => {
    expect(defeatMultiplier(at(0), income, tiers)).toBe(1)
  })

  it('uses the highest tier bonus multiplier among the Clods, times the whip', () => {
    const clods = [makeClod({ id: 'clod-1', tier: 'pro' }), makeClod({ id: 'clod-2', tier: 'max' })]
    expect(defeatMultiplier(at(1, clods), income, tiers)).toBe(80 * 3)
  })
})
