import type { System } from '../../core'
import type { OfficeLevels } from '../office-levels'
import { createShopRule } from '../shop'
import { createSpeedBoostRule } from '../speed-boost'
import { chainRules } from '../step-result'
import type { GameTuning } from '../tuning'
import { createWhipRule } from '../whip'

/**
 * The `game` rules that still run while a tutorial card is up: only what the player does
 * (purchases, speed boost, whip). Every other timer in the office stands still.
 */
export function createFrozenGameSystem(tuning: GameTuning, levels: OfficeLevels): System {
  return chainRules([
    createShopRule(tuning, levels),
    createSpeedBoostRule(tuning),
    createWhipRule(tuning),
  ])
}
