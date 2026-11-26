import type { System } from '../core'
import type { OfficeLevels } from './office-levels'
import { createMotivationRule } from './motivation'
import { createProgressRule } from './progress'
import { createEnemyRule } from './enemies'
import { createEnemyAttackRule } from './enemy-attacks'
import { createTrollSpawnRule } from './troll-spawner'
import { createShopRule } from './shop'
import { chainRules } from './step-result'
import type { GameTuning } from './tuning'
import { createWhipRule } from './whip'

/**
 * The `game` system. Order: purchases, whip, trolls (spawn, enemies, then their attacks on the player), motivation,
 * progress, so a whip lands before this step's drain and a revived Clod works this step.
 * `levels` is the office level layouts, plain data supplied by `scenes`.
 */
export function createGameSystem(tuning: GameTuning, levels: OfficeLevels): System {
  return chainRules([
    createShopRule(tuning, levels),
    createWhipRule(tuning),
    createTrollSpawnRule(tuning),
    createEnemyRule(tuning),
    createEnemyAttackRule(tuning),
    createMotivationRule(tuning),
    createProgressRule(tuning, levels),
  ])
}
