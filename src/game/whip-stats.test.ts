import { describe, expect, it } from 'vitest'
import { DEFAULT_GAME_TUNING } from './tuning'
import { whipStats } from './whip-stats'

const tuning = DEFAULT_GAME_TUNING
const { whip } = tuning

describe('whipStats', () => {
  it('is the starting whip at level 0, with damage equal to the free refill in points', () => {
    expect(whipStats(tuning, 0)).toEqual({
      range: expect.closeTo(46.2),
      arcWidth: whip.arcWidth,
      swingSeconds: expect.closeTo(whip.swingSeconds / 0.9),
      refillBonus: 0,
      enemyDamage: 20,
      pushScale: 1,
    })
  })

  it('adds one step of each stat per level, and the refill step adds to the damage too', () => {
    const level2 = whipStats(tuning, 2)
    expect(level2.range).toBeCloseTo((whip.range + 2 * whip.upgrade.rangeStep) * 1.1)
    expect(level2.refillBonus).toBeCloseTo(2 * whip.upgrade.refillStep)
    expect(level2.enemyDamage).toBe(30)
  })

  it('starts small and slow', () => {
    const start = whipStats(tuning, 0)
    expect(start.range).toBeCloseTo(46.2)
    expect(start.arcWidth).toBe(1.6)
    expect(start.swingSeconds).toBeCloseTo(0.55 / 0.9)
  })

  it('grows the reach and the arc at every level', () => {
    for (let level = 1; level <= whip.upgrade.maxLevel; level += 1) {
      const before = whipStats(tuning, level - 1)
      const after = whipStats(tuning, level)
      expect(after.range).toBeGreaterThan(before.range)
      expect(after.arcWidth).toBeGreaterThan(before.arcWidth)
    }
  })

  it('swings 10% slower at the starting whip and 33% slower at every level above it', () => {
    const unslowed = (level: number) => whip.swingSeconds - whip.upgrade.swingSecondsStep * level
    expect(whipStats(tuning, 0).swingSeconds).toBeCloseTo(unslowed(0) / 0.9)
    for (let level = 1; level < whip.auto.unlockLevel; level += 1) {
      expect(whipStats(tuning, level).swingSeconds).toBeCloseTo(unslowed(level) / 0.67)
    }
  })

  it('lashes slower from the auto attack on, at half speed', () => {
    const below = whipStats(tuning, whip.auto.unlockLevel - 1)
    const auto = whipStats(tuning, whip.auto.unlockLevel)
    const unslowed = whip.swingSeconds - whip.upgrade.swingSecondsStep * whip.auto.unlockLevel
    expect(auto.swingSeconds).toBeCloseTo((unslowed / 0.67) * 2)
    expect(auto.swingSeconds).toBeGreaterThan(below.swingSeconds)
  })

  it('adds its percentage to the reach of each level', () => {
    const reaches = [0, 1, 2, 3, 4, 5].map((level) => whipStats(tuning, level).range)
    expect(reaches).toEqual([46.2, 59.92, 74.8, 90.4, 105.8, 135.2].map((reach) => expect.closeTo(reach)))
  })

  it('at the maximum level has over twice the reach of the start, and its auto-attack swing is at half speed', () => {
    const start = whipStats(tuning, 0)
    const top = whipStats(tuning, whip.upgrade.maxLevel)
    expect(top.range).toBeCloseTo(135.2)
    expect(top.arcWidth).toBeCloseTo(2.85)
    expect(top.swingSeconds).toBeCloseTo((0.175 / 0.5695) * 2)
    expect(top.range).toBeGreaterThan(2 * start.range)
    // The sweep's angle test only handles arcs narrower than half a turn.
    expect(top.arcWidth).toBeLessThan(Math.PI)
  })

  it('stops at the maximum level', () => {
    expect(whipStats(tuning, 99)).toEqual(whipStats(tuning, whip.upgrade.maxLevel))
  })
})
