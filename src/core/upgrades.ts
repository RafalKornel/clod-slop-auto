import type { Clod } from './state/clod'
import type { GameState } from './state/game-state'
import { isTierUnlocked, nextTier } from './tiers'

/** What an upgrade offer is judged by. A `GameState` has all of it. */
type Wallet = Pick<GameState, 'tokens' | 'progress' | 'shop'>

/** Whether the next tier of `clod` is unlocked and the player can pay for it now. */
export function canUpgradeClod({ tokens, progress, shop }: Wallet, clod: Clod): boolean {
  if (clod.tier === 'agi') return false
  const next = nextTier(clod.tier)
  return (
    next.kind === 'upgrade' &&
    isTierUnlocked(next.tier, progress.stage) &&
    tokens >= shop.tierUpgradePrices[clod.tier]
  )
}
