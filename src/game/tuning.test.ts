import { describe, expect, it } from 'vitest'
import { DEFAULT_GAME_TUNING } from './tuning'

describe('DEFAULT_GAME_TUNING', () => {
  it('gives every tier a positive whole-number steady token rate', () => {
    for (const [tier, effects] of Object.entries(DEFAULT_GAME_TUNING.tiers)) {
      expect(Number.isInteger(effects.tokensPerSecond), `${tier} is a whole number`).toBe(true)
      expect(effects.tokensPerSecond, `${tier} is positive`).toBeGreaterThan(0)
    }
  })

  it('gives the whip tokens for every whip level', () => {
    const { whip } = DEFAULT_GAME_TUNING
    expect(whip.tokensByLevel).toEqual([2, 4, 8, 16, 32])
    expect(whip.tokensByLevel).toHaveLength(whip.upgrade.maxLevel + 1)
  })

  it('has the frenzy values, with a whole-number passive multiplier', () => {
    const { frenzy } = DEFAULT_GAME_TUNING
    expect(frenzy).toEqual({ durationSeconds: 6, cooldownSeconds: 6, passiveMultiplier: 3, whipMultiplier: 3 })
    expect(Number.isInteger(frenzy.passiveMultiplier)).toBe(true)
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

  it('gives each office level its troll spawn values', () => {
    const entries = DEFAULT_GAME_TUNING.troll.byOfficeLevel
    expect(entries).toHaveLength(5)
    expect(entries[0]).toEqual({ maxSimultaneous: 2, minIntervalSeconds: 15, maxIntervalSeconds: 25, groupSizeWeights: [1], levelWeights: { 1: 1, 2: 0, 3: 0 } })
    expect(entries[1]).toEqual({ maxSimultaneous: 4, minIntervalSeconds: 12, maxIntervalSeconds: 21, groupSizeWeights: [3, 1], levelWeights: { 1: 1, 2: 2, 3: 0 } })
    expect(entries[2]).toEqual({ maxSimultaneous: 6, minIntervalSeconds: 9, maxIntervalSeconds: 18, groupSizeWeights: [2, 2, 1], levelWeights: { 1: 1, 2: 2, 3: 3 } })
    expect(entries[3]).toEqual({ maxSimultaneous: 9, minIntervalSeconds: 7, maxIntervalSeconds: 14, groupSizeWeights: [1, 2, 2], levelWeights: { 1: 1, 2: 2, 3: 3 } })
    expect(entries[4]).toEqual({ maxSimultaneous: 12, minIntervalSeconds: 4, maxIntervalSeconds: 10, groupSizeWeights: [1, 2, 2, 1], levelWeights: { 1: 1, 2: 2, 3: 3 } })
  })

  it('gives the DMCA agent its body values and pays nothing for it', () => {
    expect(DEFAULT_GAME_TUNING.enemies.dmcaAgent).toMatchObject({ radius: 11, maxHealth: 200, defeatTokens: 0, hitBox: { width: 38, height: 38 } })
  })

  it('has the DMCA values, near the TV within the interaction range', () => {
    expect(DEFAULT_GAME_TUNING.dmca).toEqual({ minOfficeLevel: 2, maxSimultaneous: 1, minIntervalSeconds: 30, maxIntervalSeconds: 50, stealShare: 0.5, nearRadius: DEFAULT_GAME_TUNING.interaction.range, tvGap: 4, popSeconds: 0.5 })
  })

  it('places a group at the entrance with a 36 unit spacing', () => {
    expect(DEFAULT_GAME_TUNING.troll.groupSpacing).toBe(36)
  })
})
