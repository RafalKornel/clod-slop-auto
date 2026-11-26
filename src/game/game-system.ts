import type { System } from '../core'
import { createMotivationRule } from './motivation'
import { createProgressRule } from './progress'
import { createTrollRule } from './trolls'
import { createShopRule } from './shop'
import { chainRules } from './step-result'
import type { GameTuning } from './tuning'
import { createWhipRule } from './whip'

/**
 * The `game` system. Order: purchases, whip, trolls, motivation, progress, so a whip
 * lands before this step's drain and a revived Clod works this step.
 */
export function createGameSystem(tuning: GameTuning): System {
  return chainRules([
    createShopRule(tuning),
    createWhipRule(tuning),
    createTrollRule(tuning),
    createMotivationRule(tuning),
    createProgressRule(tuning),
  ])
}
