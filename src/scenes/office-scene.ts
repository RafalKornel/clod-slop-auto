import type { GameState, System, TierRates } from '../core'
import { DEFAULT_GAME_TUNING, POINTS_PER_UNIT, createGameSystem, whipStats } from '../game'
import type { GameTuning, OfficeLevels } from '../game'
import type { FloaterBaselines, HitBoxes, MotivationCapacity } from '../rendering'
import { DEFAULT_PHYSICS_TUNING, createPhysicsSystem } from '../physics'
import { chainSystems } from './chain-systems'
import { createOfficeState } from './office-layout'
import { OFFICE_LEVELS } from './office-levels'

export type SceneConfig = {
  readonly tuning: GameTuning
  readonly levels: OfficeLevels
  /** How close the player must be to interact; for the renderer and the HUD. */
  readonly interactionRange: number
  /** Whip hit rectangles; for the hitbox debug view. */
  readonly hitBoxes: HitBoxes
  /** Values that give a floating number its regular size. */
  readonly floaterBaselines: FloaterBaselines
  /** Motivation a full bar holds per tier, in points; for the bar, the tooltip and floating numbers. */
  readonly motivationCapacity: MotivationCapacity
  /** Steady token income per tier, in tokens per second; for the HUD's income line. */
  readonly tokenRates: TierRates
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
    hitBoxes: {
      clod: DEFAULT_GAME_TUNING.whip.clodHitBox,
      enemy: {
        troll: {
          1: DEFAULT_GAME_TUNING.enemies.troll[1].hitBox,
          2: DEFAULT_GAME_TUNING.enemies.troll[2].hitBox,
          3: DEFAULT_GAME_TUNING.enemies.troll[3].hitBox,
        },
      },
    },
    floaterBaselines: {
      // A free Clod's refill per hit, the troll's drain per hit (both in points), tokens at
      // half motivation, the whip's damage at level 0, and 1% of a stage.
      motivationGain: DEFAULT_GAME_TUNING.tiers.free.refillPerHit * POINTS_PER_UNIT,
      motivationLoss: DEFAULT_GAME_TUNING.enemies.troll[1].hitMotivationLoss * POINTS_PER_UNIT,
      tokens: DEFAULT_GAME_TUNING.whip.maxTokens / 2,
      damage: whipStats(DEFAULT_GAME_TUNING, 0).enemyDamage,
      progress: 0.01,
    },
    motivationCapacity: {
      free: DEFAULT_GAME_TUNING.tiers.free.motivationCapacity,
      pro: DEFAULT_GAME_TUNING.tiers.pro.motivationCapacity,
      max: DEFAULT_GAME_TUNING.tiers.max.motivationCapacity,
      ultra: DEFAULT_GAME_TUNING.tiers.ultra.motivationCapacity,
    },
    tokenRates: {
      free: DEFAULT_GAME_TUNING.tiers.free.tokensPerSecond,
      pro: DEFAULT_GAME_TUNING.tiers.pro.tokensPerSecond,
      max: DEFAULT_GAME_TUNING.tiers.max.tokensPerSecond,
      ultra: DEFAULT_GAME_TUNING.tiers.ultra.tokensPerSecond,
    },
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
