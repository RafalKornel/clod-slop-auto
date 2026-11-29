import { describe, expect, it } from 'vitest'
import { Clod } from './state/clod'
import { PortProgress } from './state/progress'
import { Shop } from './state/shop'
import type { SubscriptionTier } from './state/tier'
import { canUpgradeClod } from './upgrades'

function clod(tier: SubscriptionTier): Clod {
  return new Clod({
    id: 'clod-1',
    deskId: 'desk-1',
    tier,
    motivation: 1,
    activity: { kind: 'working' },
    frenzy: { kind: 'calm' },
  })
}

const shop = new Shop({
  clodPrice: 20,
  deskPrice: 50,
  tierUpgradePrices: { free: 40, pro: 80, max: 160, ultra: 320, mythical: 640 },
  officeUpgrade: { kind: 'locked' },
  whipUpgrade: { kind: 'max-level' },
  unlockedOfficeLevel: 1,
})
const first = new PortProgress({ stage: 'it-boots', completion: 0, completedStages: [] })
const second = new PortProgress({
  stage: 'it-runs',
  completion: 0,
  completedStages: ['it-boots'],
})

describe('canUpgradeClod', () => {
  it('needs the next tier unlocked and the tokens for it', () => {
    expect(canUpgradeClod({ tokens: 40, progress: first, shop }, clod('free'))).toBe(false)
    expect(canUpgradeClod({ tokens: 39, progress: second, shop }, clod('free'))).toBe(false)
    expect(canUpgradeClod({ tokens: 40, progress: second, shop }, clod('free'))).toBe(true)
  })

  it('is false for the best tier', () => {
    expect(canUpgradeClod({ tokens: 10_000, progress: second, shop }, clod('agi'))).toBe(false)
  })
})
