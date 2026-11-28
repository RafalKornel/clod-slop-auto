import { describe, expect, it } from 'vitest'
import { DEFAULT_GAME_TUNING } from './tuning'
import { whipStats } from './whip-stats'

const tuning = DEFAULT_GAME_TUNING
const { whip } = tuning

describe('whipStats', () => {
  it('is the starting whip at level 0, with damage equal to the free refill in points', () => {
    expect(whipStats(tuning, 0)).toEqual({
      range: whip.range,
      arcWidth: whip.arcWidth,
      swingSeconds: whip.swingSeconds,
      refillBonus: 0,
      enemyDamage: 20,
      pushScale: 1,
    })
  })

  it('adds one step of each stat per level, and the refill step adds to the damage too', () => {
    const level2 = whipStats(tuning, 2)
    expect(level2.range).toBe(whip.range + 2 * whip.upgrade.rangeStep)
    expect(level2.refillBonus).toBeCloseTo(2 * whip.upgrade.refillStep)
    expect(level2.enemyDamage).toBe(30)
  })

  it('starts small and slow', () => {
    const start = whipStats(tuning, 0)
    expect(start.range).toBe(44)
    expect(start.arcWidth).toBe(1.6)
    expect(start.swingSeconds).toBe(0.55)
  })

  it('grows the reach and the arc and shortens the swing at every level', () => {
    for (let level = 1; level <= whip.upgrade.maxLevel; level += 1) {
      const before = whipStats(tuning, level - 1)
      const after = whipStats(tuning, level)
      expect(after.range).toBeGreaterThan(before.range)
      expect(after.arcWidth).toBeGreaterThan(before.arcWidth)
      expect(after.swingSeconds).toBeLessThan(before.swingSeconds)
    }
  })

  it('at the maximum level has over twice the reach and under half the swing time of the start', () => {
    const start = whipStats(tuning, 0)
    const top = whipStats(tuning, whip.upgrade.maxLevel)
    expect(top.range).toBe(92)
    expect(top.arcWidth).toBeCloseTo(2.6)
    expect(top.swingSeconds).toBeCloseTo(0.25)
    expect(top.range).toBeGreaterThan(2 * start.range)
    expect(top.swingSeconds).toBeLessThan(start.swingSeconds / 2)
    // The sweep's angle test only handles arcs narrower than half a turn.
    expect(top.arcWidth).toBeLessThan(Math.PI)
  })

  it('stops at the maximum level', () => {
    expect(whipStats(tuning, 99)).toEqual(whipStats(tuning, whip.upgrade.maxLevel))
  })
})
