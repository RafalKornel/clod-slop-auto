import { isTierUnlocked, nextTier } from '../core'
import type { ClodId, GameState, StepResult } from '../core'
import { withinRange } from './interaction'
import { grownPrice } from './prices'
import { rejected } from './purchase'
import type { GameTuning } from './tuning'

/**
 * Moves a Clod up one subscription tier. Checks, in order: Clod exists, its
 * desk is in range, not already Ultra, the next tier is unlocked at the current
 * stage, enough tokens. The price of upgrading out of the Clod's old tier then
 * grows (so every Clod upgraded from that tier makes the next one dearer).
 */
export function upgradeClod(
  state: GameState,
  clodId: ClodId,
  tuning: GameTuning,
): StepResult {
  const clod = state.clodById(clodId)
  if (clod === null) return rejected(state, 'unknown-clod')
  const desk = state.office.deskById(clod.deskId)
  if (desk === null) return rejected(state, 'unknown-clod')
  if (!withinRange(state, desk.bounds, tuning.interaction.range)) {
    return rejected(state, 'out-of-range')
  }
  if (clod.tier === 'ultra') return rejected(state, 'tier-maxed')
  const next = nextTier(clod.tier)
  if (next.kind === 'maxed') return rejected(state, 'tier-maxed')
  if (!isTierUnlocked(next.tier, state.progress.stage)) {
    return rejected(state, 'tier-locked')
  }
  const from = clod.tier
  const price = state.shop.tierUpgradePrices[from]
  if (state.tokens < price) return rejected(state, 'not-enough-tokens')
  return {
    state: state
      .pay(price)
      .withShop(
        state.shop.withTierUpgradePrice(
          from,
          grownPrice(price, tuning.shop.tierUpgradePriceGrowth),
        ),
      )
      .withClod(clod.upgradedTo(next.tier)),
    events: [{ kind: 'clod-upgraded', clodId: clod.id, tier: next.tier }],
  }
}
