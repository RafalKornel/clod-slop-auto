import { describe, expect, it } from 'vitest'
import { DEFAULT_GAME_TUNING } from './tuning'
import { whipStats } from './whip-stats'

const tuning = DEFAULT_GAME_TUNING
const { whip } = tuning

describe('whipStats', () => {
  it('is the starting whip at level 0, with damage equal to the free refill in points', () => {
    expect(whipStats(tuning, 0)).toEqual({
      range: whip.range,
      refillBonus: 0,
      enemyDamage: 20,
    })
  })

  it('adds one step of each stat per level, and the refill step adds to the damage too', () => {
    const level2 = whipStats(tuning, 2)
    expect(level2.range).toBe(whip.range + 2 * whip.upgrade.rangeStep)
    expect(level2.refillBonus).toBeCloseTo(2 * whip.upgrade.refillStep)
    expect(level2.enemyDamage).toBe(30)
  })

  it('stops at the maximum level', () => {
    expect(whipStats(tuning, 99)).toEqual(whipStats(tuning, whip.upgrade.maxLevel))
  })
})
