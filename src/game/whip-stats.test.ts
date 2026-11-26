import { describe, expect, it } from 'vitest'
import { DEFAULT_GAME_TUNING } from './tuning'
import { whipStats } from './whip-stats'

const { whip } = DEFAULT_GAME_TUNING

describe('whipStats', () => {
  it('is the starting whip at level 0', () => {
    expect(whipStats(whip, 0)).toEqual({
      range: whip.range,
      refillBonus: 0,
      trollDamage: whip.trollDamage,
    })
  })

  it('adds one step of each stat per level', () => {
    const level2 = whipStats(whip, 2)
    expect(level2.range).toBe(whip.range + 2 * whip.upgrade.rangeStep)
    expect(level2.refillBonus).toBeCloseTo(2 * whip.upgrade.refillStep)
    expect(level2.trollDamage).toBe(whip.trollDamage + 2 * whip.upgrade.damageStep)
  })

  it('stops at the maximum level', () => {
    expect(whipStats(whip, 99)).toEqual(whipStats(whip, whip.upgrade.maxLevel))
  })
})
