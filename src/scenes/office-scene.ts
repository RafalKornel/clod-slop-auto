import type { Enemy, GameState, IncomeMultiplier, ProgressRate, System, TierRates } from '../core'
import {
  DEFAULT_GAME_TUNING,
  clodWhipReach,
  createGameSystem,
  currentProgressStealRate,
  currentTokenProgressRate,
  enemyTuning,
  globalMultiplier,
  whipStats,
} from '../game'
import type { GameTuning, OfficeLevels } from '../game'
import type {
  FloaterBaselines,
  HitBoxes,
  MotivationCapacity,
  WhipTimings,
} from '../rendering'
import { DEFAULT_PHYSICS_TUNING, createPhysicsSystem } from '../physics'
import { chainSystems } from './chain-systems'
import { createOfficeState } from './office-layout'
import { OFFICE_LEVELS } from './office-levels'

export type SceneConfig = {
  readonly tuning: GameTuning
  readonly levels: OfficeLevels
  /** How close the player must be to interact; for the renderer and the HUD. */
  readonly interactionRange: number
  /** How far the player's whip reaches a Clod now; for the HUD's nearest Clod mark. */
  readonly clodReach: (state: GameState) => number
  /** Seconds between an enemy's hits on the Clod it spams; for the HUD's red over that Clod. */
  readonly hitInterval: (enemy: Enemy) => number
  /** Whip hit rectangles; for the hitbox debug view. */
  readonly hitBoxes: HitBoxes
  /** Values that give a floating number its regular size. */
  readonly floaterBaselines: FloaterBaselines
  /** Motivation a full bar holds per tier, in points; for the bar. */
  readonly motivationCapacity: MotivationCapacity
  /** Whip timings, so the renderer's crack spark and charge ring match the game. */
  readonly whipTimings: WhipTimings
  /** Steady token income per tier before multipliers, in tokens per second; for the HUD's income line. */
  readonly tokenRates: TierRates
  /** Multiplier on all income; for the HUD's income line. */
  readonly incomeMultiplier: IncomeMultiplier
  /** Multiplier on a frenzied Clod's steady income; for the HUD's income line. */
  readonly frenzyIncomeMultiplier: number
  /** Port progress per second; for the HUD's progress rate line. */
  readonly tokenProgressRate: ProgressRate
  /** Progress DMCA agents remove per second; for the HUD's DMCA line. */
  readonly progressStealRate: ProgressRate
}

export type Scene = {
  readonly config: SceneConfig
  readonly initialState: GameState
  /** All systems in order: physics first, so `game` sees fresh positions. */
  readonly step: System
}

export function createOfficeScene(): Scene {
  const config: SceneConfig = {
    tuning: DEFAULT_GAME_TUNING,
    levels: OFFICE_LEVELS,
    interactionRange: DEFAULT_GAME_TUNING.interaction.range,
    clodReach: (state) => clodWhipReach(state, DEFAULT_GAME_TUNING),
    hitInterval: (enemy) => enemyTuning(DEFAULT_GAME_TUNING, enemy).hitIntervalSeconds,
    hitBoxes: {
      clod: DEFAULT_GAME_TUNING.whip.clodHitBox,
      subagent: {
        haiku: DEFAULT_GAME_TUNING.subagents.models.haiku.hitBox,
        sonnet: DEFAULT_GAME_TUNING.subagents.models.sonnet.hitBox,
        opus: DEFAULT_GAME_TUNING.subagents.models.opus.hitBox,
        fable: DEFAULT_GAME_TUNING.subagents.models.fable.hitBox,
      },
      enemy: {
        troll: {
          1: DEFAULT_GAME_TUNING.enemies.troll[1].hitBox,
          2: DEFAULT_GAME_TUNING.enemies.troll[2].hitBox,
          3: DEFAULT_GAME_TUNING.enemies.troll[3].hitBox,
          4: DEFAULT_GAME_TUNING.enemies.troll[4].hitBox,
        },
        dmcaAgent: {
          1: DEFAULT_GAME_TUNING.enemies.dmcaAgent[1].hitBox,
          2: DEFAULT_GAME_TUNING.enemies.dmcaAgent[2].hitBox,
          3: DEFAULT_GAME_TUNING.enemies.dmcaAgent[3].hitBox,
          4: DEFAULT_GAME_TUNING.enemies.dmcaAgent[4].hitBox,
        },
      },
    },
    floaterBaselines: {
      // The whip's tokens and damage at level 0, and 1% of a stage.
      tokens: DEFAULT_GAME_TUNING.whip.tokensPerHit,
      damage: whipStats(DEFAULT_GAME_TUNING, 0).enemyDamage,
      progress: 0.01,
    },
    motivationCapacity: {
      free: DEFAULT_GAME_TUNING.tiers.free.motivationCapacity,
      pro: DEFAULT_GAME_TUNING.tiers.pro.motivationCapacity,
      max: DEFAULT_GAME_TUNING.tiers.max.motivationCapacity,
      ultra: DEFAULT_GAME_TUNING.tiers.ultra.motivationCapacity,
      mythical: DEFAULT_GAME_TUNING.tiers.mythical.motivationCapacity,
      agi: DEFAULT_GAME_TUNING.tiers.agi.motivationCapacity,
    },
    whipTimings: {
      snapProgress: DEFAULT_GAME_TUNING.whip.snapProgress,
      chargedSeconds: DEFAULT_GAME_TUNING.whip.charge.charged.holdSeconds,
      overchargedSeconds: DEFAULT_GAME_TUNING.whip.charge.overcharged.holdSeconds,
      overchargeUnlockLevel: DEFAULT_GAME_TUNING.whip.charge.overcharged.unlockLevel,
    },
    tokenRates: {
      free: DEFAULT_GAME_TUNING.tiers.free.tokensPerSecond,
      pro: DEFAULT_GAME_TUNING.tiers.pro.tokensPerSecond,
      max: DEFAULT_GAME_TUNING.tiers.max.tokensPerSecond,
      ultra: DEFAULT_GAME_TUNING.tiers.ultra.tokensPerSecond,
      mythical: DEFAULT_GAME_TUNING.tiers.mythical.tokensPerSecond,
      agi: DEFAULT_GAME_TUNING.tiers.agi.tokensPerSecond,
    },
    incomeMultiplier: (state) => globalMultiplier(state, DEFAULT_GAME_TUNING.income),
    frenzyIncomeMultiplier: DEFAULT_GAME_TUNING.frenzy.passiveMultiplier,
    tokenProgressRate: (state) => currentTokenProgressRate(state, DEFAULT_GAME_TUNING),
    progressStealRate: (state) => currentProgressStealRate(state, DEFAULT_GAME_TUNING),
  }
  return {
    config,
    initialState: createOfficeState(),
    step: chainSystems([
      createPhysicsSystem(DEFAULT_PHYSICS_TUNING),
      createGameSystem(config.tuning, config.levels),
    ]),
  }
}
