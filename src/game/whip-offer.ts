import { STAGE_ORDER } from '../core'
import type { GameState, WhipUpgradeOffer } from '../core'
import { valueAtLevel } from './level-values'
import type { GameTuning } from './tuning'
import { movesUnlockedAt } from './whip-moves'

/** Price in tokens of the upgrade that takes the whip to `level` (1 or more). */
export function whipUpgradePrice(level: number, tuning: GameTuning['whip']): number {
  return valueAtLevel(tuning.upgrade.prices, level)
}

function offerFor(state: GameState, tuning: GameTuning['whip']): WhipUpgradeOffer {
  const { whipLevel } = state.player
  if (whipLevel >= tuning.upgrade.maxLevel) return { kind: 'max-level' }
  const next = whipLevel + 1
  // Level n needs n finished stages. Stages finish in order, so the one to finish is the n-th.
  if (state.progress.completedStages.length < next) {
    // There are more stages than whip levels, so the fallback only satisfies the type checker.
    return { kind: 'locked', stage: STAGE_ORDER[next - 1] ?? state.progress.stage }
  }
  return { kind: 'available', price: whipUpgradePrice(next, tuning), unlocks: movesUnlockedAt(next, tuning) }
}

/**
 * The one place that writes `shop.whipUpgrade`: derives it from the player's
 * whip level, the finished stages and the tuning.
 */
export function withWhipOffer(state: GameState, tuning: GameTuning['whip']): GameState {
  return state.withShop(state.shop.withWhipUpgrade(offerFor(state, tuning)))
}
