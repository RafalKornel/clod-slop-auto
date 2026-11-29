import { describe, expect, it } from 'vitest'
import { DEFAULT_GAME_TUNING } from './tuning'

describe('DEFAULT_GAME_TUNING', () => {
  it('gives every tier a positive whole-number steady token rate', () => {
    for (const [tier, effects] of Object.entries(DEFAULT_GAME_TUNING.tiers)) {
      expect(Number.isInteger(effects.tokensPerSecond), `${tier} is a whole number`).toBe(true)
      expect(effects.tokensPerSecond, `${tier} is positive`).toBeGreaterThan(0)
    }
  })

  it('sets income by tier and whip level only, the office does not multiply it', () => {
    const { tiers, whip, income } = DEFAULT_GAME_TUNING
    expect(Object.values(tiers).map((tier) => tier.tokensPerSecond)).toEqual([5, 800, 6400, 64000, 384000, 11520000])
    expect(Object.values(tiers).map((tier) => tier.tokenMultiplier)).toEqual([1, 160, 1280, 12800, 76800, 2304000])
    expect(Object.values(tiers).map((tier) => tier.bonusMultiplier)).toEqual([1, 40, 80, 200, 1200, 36000])
    expect(whip.tokensPerHit).toBe(10)
    expect(income.whipLevelMultipliers).toEqual([1, 3, 9, 27, 81])
  })

  it('gives a price for every Clod, tier, whip and office purchase', () => {
    const { shop, whip, office } = DEFAULT_GAME_TUNING
    expect(shop.clodPrices).toEqual([200, 15e3, 500e3, 15e6, 1.5e9, 80e9])
    expect(shop.tierUpgradePrices).toEqual({ free: 1500, pro: 600e3, max: 18e6, ultra: 600e6, mythical: 18e9 })
    expect(whip.upgrade.prices).toEqual([30e3, 1e6, 30e6, 3e9])
    expect(whip.upgrade.prices).toHaveLength(whip.upgrade.maxLevel)
    expect(office.upgradePrices).toEqual([750, 300e3, 9e6, 300e6, 9e9])
  })

  it('has the frenzy values, with a whole-number passive multiplier', () => {
    const { frenzy } = DEFAULT_GAME_TUNING
    expect(frenzy).toEqual({ durationSeconds: 6, cooldownSeconds: 6, passiveMultiplier: 3, whipMultiplier: 3 })
    expect(Number.isInteger(frenzy.passiveMultiplier)).toBe(true)
  })

  it('sets the repel cooldown to 2 seconds', () => {
    expect(DEFAULT_GAME_TUNING.repelCooldownSeconds).toBe(2)
  })

  it('gives each troll level its own body values, with level 1 as the base', () => {
    const { troll } = DEFAULT_GAME_TUNING.enemies
    expect(troll[1]).toMatchObject({ radius: 10, maxHealth: 100, defeatTokens: 25, spamDistance: 20, hitMotivationLoss: 0.1, attackReach: 26, repelDistance: 32, hitBox: { width: 36, height: 36 } })
    expect(troll[2]).toMatchObject({ radius: 13, maxHealth: 200, defeatTokens: 50, spamDistance: 23, hitMotivationLoss: 0.15, attackReach: 29, repelDistance: 33.5, hitBox: { width: 42, height: 42 } })
    expect(troll[3]).toMatchObject({ radius: 16, maxHealth: 350, defeatTokens: 90, spamDistance: 26, hitMotivationLoss: 0.2, attackReach: 32, repelDistance: 35, hitBox: { width: 48, height: 48 } })
    expect(troll[4]).toMatchObject({ radius: 26, maxHealth: 900, defeatTokens: 600, spamDistance: 36, hitMotivationLoss: 0.25, attackReach: 42, repelDistance: 40, hitBox: { width: 68, height: 68 } })
  })

  it('keeps the timing and randomness the same on every troll level', () => {
    const { troll } = DEFAULT_GAME_TUNING.enemies
    for (const level of [2, 3, 4] as const) {
      expect(troll[level].arrivalDistance).toBe(troll[1].arrivalDistance)
      expect(troll[level].hitIntervalSeconds).toBe(troll[1].hitIntervalSeconds)
      expect(troll[level].randomness).toEqual(troll[1].randomness)
    }
  })

  it('gives each office level its troll spawn values', () => {
    const entries = DEFAULT_GAME_TUNING.troll.byOfficeLevel
    expect(entries).toHaveLength(6)
    expect(entries[0]).toEqual({ maxSimultaneous: 2, minIntervalSeconds: 11.25, maxIntervalSeconds: 17.5, wave: { kind: 'random', groupSizeWeights: [1], levelWeights: { 1: 1, 2: 0, 3: 0, 4: 0 } } })
    expect(entries[1]).toEqual({ maxSimultaneous: 2, minIntervalSeconds: 9, maxIntervalSeconds: 14, wave: { kind: 'random', groupSizeWeights: [3, 1], levelWeights: { 1: 3, 2: 1, 3: 0, 4: 0 } } })
    expect(entries[2]).toEqual({ maxSimultaneous: 3, minIntervalSeconds: 10, maxIntervalSeconds: 15, wave: { kind: 'random', groupSizeWeights: [2, 2], levelWeights: { 1: 1, 2: 2, 3: 1, 4: 0 } } })
    expect(entries[3]).toEqual({ maxSimultaneous: 5, minIntervalSeconds: 11, maxIntervalSeconds: 16, wave: { kind: 'random', groupSizeWeights: [1, 2, 1], levelWeights: { 1: 1, 2: 2, 3: 2, 4: 0 } } })
    expect(entries[4]).toEqual({ maxSimultaneous: 8, minIntervalSeconds: 25, maxIntervalSeconds: 35, wave: { kind: 'swarm', counts: { 1: 5, 2: 2, 3: 0, 4: 1 } } })
    expect(entries[5]).toEqual({ maxSimultaneous: 8, minIntervalSeconds: 20, maxIntervalSeconds: 30, wave: { kind: 'swarm', counts: { 1: 5, 2: 0, 3: 2, 4: 1 } } })
  })

  it('gives each DMCA agent level its body values, with the same health and no tokens for a defeat', () => {
    const { dmcaAgent } = DEFAULT_GAME_TUNING.enemies
    expect(dmcaAgent[1]).toMatchObject({ radius: 11, spamDistance: 21, attackReach: 29, repelDistance: 33.5, hitBox: { width: 38, height: 38 } })
    expect(dmcaAgent[2]).toMatchObject({ radius: 13, spamDistance: 23, attackReach: 31, repelDistance: 34.5, hitBox: { width: 42, height: 42 } })
    expect(dmcaAgent[3]).toMatchObject({ radius: 15, spamDistance: 25, attackReach: 33, repelDistance: 35.5, hitBox: { width: 46, height: 46 } })
    expect(dmcaAgent[4]).toMatchObject({ radius: 17, spamDistance: 27, attackReach: 35, repelDistance: 36.5, hitBox: { width: 50, height: 50 } })
    for (const level of [1, 2, 3, 4] as const) {
      expect(dmcaAgent[level]).toMatchObject({ maxHealth: 200, defeatTokens: 0 })
      expect(dmcaAgent[level].attackReach).toBe(dmcaAgent[level].radius + 18)
      expect(dmcaAgent[level].repelDistance).toBe((dmcaAgent[level].radius + 56) / 2)
    }
  })

  it('gives each DMCA agent level a bigger drain share', () => {
    const shares = DEFAULT_GAME_TUNING.dmca.stealShareByLevel
    expect(shares).toEqual({ 1: 0.75, 2: 1, 3: 1.25, 4: 1.5 })
  })

  it('has the DMCA values, near the TV within the interaction range', () => {
    expect(DEFAULT_GAME_TUNING.dmca).toEqual({ minOfficeLevel: 2, maxSimultaneous: 1, minIntervalSeconds: 30, maxIntervalSeconds: 50, stealShareByLevel: { 1: 0.75, 2: 1, 3: 1.25, 4: 1.5 }, nearRadius: DEFAULT_GAME_TUNING.interaction.range, tvGap: 4, popSeconds: 0.5 })
  })

  it('places a group at the entrance with a 48 unit spacing', () => {
    expect(DEFAULT_GAME_TUNING.troll.groupSpacing).toBe(48)
  })
})
