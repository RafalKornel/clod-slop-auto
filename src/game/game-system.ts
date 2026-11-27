import type { System } from '../core'
import type { OfficeLevels } from './office-levels'
import { createMotivationRule } from './motivation'
import { createProgressRule } from './progress'
import { createTokenIncomeRule } from './token-income'
import { createTokenProgressRule } from './token-progress'
import { createEnemyRule } from './enemies'
import { createEnemyAttackRule } from './enemy-attacks'
import { createDmcaArrivalRule } from './dmca-arrival'
import { createDmcaSpawnRule } from './dmca-spawner'
import { createProgressStealRule } from './progress-steal'
import { createFrenzyRule } from './frenzy'
import { createTrollSpawnRule } from './troll-spawner'
import { createShopRule } from './shop'
import { chainRules } from './step-result'
import type { GameTuning } from './tuning'
import { createSpeedBoostRule } from './speed-boost'
import { createSubagentRule } from './subagents'
import { createWhipRule } from './whip'

/**
 * The `game` system. Order: purchases, speed boost (it reads the whip before this step's swing), whip, enemies (troll and DMCA agent spawns, enemies following Clods, DMCA agents walking to the TV, then attacks on the player), motivation,
 * token income, DMCA steal (just before progress), progress (one rule per progress mode), subagent lifetimes (after both, so a subagent earns for its whole life), frenzy timers, so a whip lands before this step's drain and a revived Clod works this step,
 * a Clod that runs out this step does not pay for it, and a frenzy that starts this step already pays this step.
 * `levels` is the office level layouts, plain data supplied by `scenes`.
 */
export function createGameSystem(tuning: GameTuning, levels: OfficeLevels): System {
  return chainRules([
    createShopRule(tuning, levels),
    createSpeedBoostRule(tuning),
    createWhipRule(tuning),
    createTrollSpawnRule(tuning),
    createDmcaSpawnRule(tuning),
    createEnemyRule(tuning),
    createDmcaArrivalRule(tuning),
    createEnemyAttackRule(tuning),
    createMotivationRule(tuning),
    createTokenIncomeRule(tuning),
    createProgressStealRule(tuning),
    createProgressRule(tuning, levels),
    createTokenProgressRule(tuning, levels),
    createSubagentRule(),
    createFrenzyRule(tuning),
  ])
}
