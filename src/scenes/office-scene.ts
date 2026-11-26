import type { GameState, System } from '../core'
import { DEFAULT_GAME_TUNING, createGameSystem } from '../game'
import type { GameTuning, OfficeLevels } from '../game'
import type { HitBoxes } from '../rendering'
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
      enemy: { troll: DEFAULT_GAME_TUNING.enemies.troll.hitBox },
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
