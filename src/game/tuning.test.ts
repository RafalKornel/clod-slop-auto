import { describe, expect, it } from 'vitest'
import { DEFAULT_GAME_TUNING } from './tuning'

describe('DEFAULT_GAME_TUNING', () => {
  it('gives every tier a positive whole-number steady token rate', () => {
    for (const [tier, effects] of Object.entries(DEFAULT_GAME_TUNING.tiers)) {
      expect(Number.isInteger(effects.tokensPerSecond), `${tier} is a whole number`).toBe(true)
      expect(effects.tokensPerSecond, `${tier} is positive`).toBeGreaterThan(0)
    }
  })

  it('gives each troll level its own body values, with level 1 as the base', () => {
    const { troll } = DEFAULT_GAME_TUNING.enemies
    expect(troll[1]).toMatchObject({ radius: 10, maxHealth: 100, defeatTokens: 25, spamDistance: 20, hitMotivationLoss: 0.1, attackReach: 26, repelDistance: 64, hitBox: { width: 36, height: 36 } })
    expect(troll[2]).toMatchObject({ radius: 13, maxHealth: 200, defeatTokens: 50, spamDistance: 23, hitMotivationLoss: 0.15, attackReach: 29, repelDistance: 67, hitBox: { width: 42, height: 42 } })
    expect(troll[3]).toMatchObject({ radius: 16, maxHealth: 350, defeatTokens: 90, spamDistance: 26, hitMotivationLoss: 0.2, attackReach: 32, repelDistance: 70, hitBox: { width: 48, height: 48 } })
  })

  it('keeps the timing and randomness the same on every troll level', () => {
    const { troll } = DEFAULT_GAME_TUNING.enemies
    for (const level of [2, 3] as const) {
      expect(troll[level].arrivalDistance).toBe(troll[1].arrivalDistance)
      expect(troll[level].hitIntervalSeconds).toBe(troll[1].hitIntervalSeconds)
      expect(troll[level].attackIntervalSeconds).toBe(troll[1].attackIntervalSeconds)
      expect(troll[level].randomness).toEqual(troll[1].randomness)
    }
  })

  it('gives each office level a troll spawn entry, with the last entry for higher levels', () => {
    const entries = DEFAULT_GAME_TUNING.troll.byOfficeLevel
    expect(entries).toHaveLength(5)
    expect(entries[0]).toEqual({ maxSimultaneous: 2, minIntervalSeconds: 25, maxIntervalSeconds: 45, levelWeights: { 1: 1, 2: 0, 3: 0 } })
    expect(entries[4]).toEqual({ maxSimultaneous: 6, minIntervalSeconds: 10, maxIntervalSeconds: 20, levelWeights: { 1: 1, 2: 2, 3: 3 } })
  })
})
