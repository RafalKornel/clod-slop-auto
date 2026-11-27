import { describe, expect, it } from 'vitest'
import { NO_MOD, rollCritical, scaledCritical, tierSteps, whipLevelSteps } from './critical'
import { DEFAULT_GAME_TUNING } from './tuning'

const { critical } = DEFAULT_GAME_TUNING
const { whipLevelMod, tierMod } = critical

/** A random source that always returns `value`. */
const constant = (value: number) => () => value

describe('scaledCritical', () => {
  it('leaves the base rule as it is with no steps', () => {
    expect(scaledCritical(critical.clodTokens, whipLevelMod, 0)).toEqual(critical.clodTokens)
  })

  it('adds chancePerStep of the base chance and multiplierPerStep of the base multiplier per step', () => {
    const odds = scaledCritical({ chance: 0.1, multiplier: 2 }, whipLevelMod, 2)
    expect(odds.chance).toBeCloseTo(0.1 * (1 + 0.25 * 2))
    expect(odds.multiplier).toBeCloseTo(2 * (1 + 0.1 * 2))
  })

  it('scales relative to the base rule, not by a fixed amount', () => {
    const big = scaledCritical({ chance: 0.2, multiplier: 4 }, tierMod, 1)
    expect(big.chance).toBeCloseTo(0.2 * 1.25)
    expect(big.multiplier).toBeCloseTo(4 * 1.1)
  })

  it('caps the chance at 1 but still scales the multiplier', () => {
    const odds = scaledCritical({ chance: 0.9, multiplier: 2 }, whipLevelMod, 4)
    expect(odds.chance).toBe(1)
    expect(odds.multiplier).toBeCloseTo(2 * 1.4)
  })

  it('has no effect from NO_MOD', () => {
    expect(scaledCritical(critical.trollDrain, NO_MOD, 3)).toEqual(critical.trollDrain)
  })
})

describe('rollCritical', () => {
  const rule = { chance: 0.5, multiplier: 2 }

  it('is critical when the draw is below the chance, with the multiplier', () => {
    expect(rollCritical(rule, NO_MOD, 0, constant(0.49))).toEqual({ critical: true, multiplier: 2 })
  })

  it('is not critical when the draw is at or above the chance, with multiplier 1', () => {
    expect(rollCritical(rule, NO_MOD, 0, constant(0.5))).toEqual({ critical: false, multiplier: 1 })
    expect(rollCritical(rule, NO_MOD, 0, constant(0.99))).toEqual({ critical: false, multiplier: 1 })
  })

  it('uses the scaled chance as the threshold', () => {
    // 0.5 * (1 + 0.25 * 1) = 0.625: a draw of 0.6 is critical only with one step of the mod.
    expect(rollCritical(rule, whipLevelMod, 1, constant(0.6)).critical).toBe(true)
    expect(rollCritical(rule, whipLevelMod, 0, constant(0.6)).critical).toBe(false)
  })

  it('never fires at chance 0 and always fires at chance 1', () => {
    expect(rollCritical({ chance: 0, multiplier: 2 }, NO_MOD, 0, constant(0)).critical).toBe(false)
    expect(rollCritical({ chance: 1, multiplier: 2 }, NO_MOD, 0, constant(0.999)).critical).toBe(true)
  })

  it('returns the scaled multiplier when critical', () => {
    const roll = rollCritical(critical.progress, tierMod, 3, constant(0))
    expect(roll.critical).toBe(true)
    expect(roll.multiplier).toBeCloseTo(3 * (1 + 0.1 * 3))
  })

  it('draws random() exactly once', () => {
    let draws = 0
    rollCritical(rule, whipLevelMod, 1, () => {
      draws += 1
      return 0.3
    })
    expect(draws).toBe(1)
  })
})

describe('step helpers', () => {
  it('clamps the whip level to 0..maxLevel', () => {
    expect(whipLevelSteps(-1, 4)).toBe(0)
    expect(whipLevelSteps(2, 4)).toBe(2)
    expect(whipLevelSteps(9, 4)).toBe(4)
  })

  it('counts a tier as its place from free', () => {
    expect(tierSteps('free')).toBe(0)
    expect(tierSteps('pro')).toBe(1)
    expect(tierSteps('max')).toBe(2)
    expect(tierSteps('ultra')).toBe(3)
  })
})
