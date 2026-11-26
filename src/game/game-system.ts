import type { System } from '../core'
import { createMotivationRule } from './motivation'
import { createProgressRule } from './progress'
import { createShopRule } from './shop'
import { chainRules } from './step-result'
import { DEFAULT_GAME_TUNING } from './tuning'
import type { GameTuning } from './tuning'
import { createWhipRule } from './whip'

/**
 * The `game` system. Order: purchases, whip, motivation, progress, so a whip
 * lands before this step's drain and a revived Clod works this step.
 */
export function createGameSystem(
  tuning: GameTuning = DEFAULT_GAME_TUNING,
): System {
  return chainRules([
    createShopRule(tuning),
    createWhipRule(tuning),
    createMotivationRule(tuning),
    createProgressRule(tuning),
  ])
}
