import type { GameState, System } from '../core'
import { DEFAULT_GAME_TUNING, createGameSystem } from '../game'
import type { GameTuning, OfficeLevels } from '../game'
import { DEFAULT_PHYSICS_TUNING, createPhysicsSystem } from '../physics'
import { chainSystems } from './chain-systems'
import { createOfficeState } from './office-layout'
import { OFFICE_LEVELS } from './office-levels'

export type SceneConfig = {
  readonly tuning: GameTuning
  readonly levels: OfficeLevels
  /** How close the player must be to interact; for the renderer and the HUD. */
  readonly interactionRange: number
}

export type Scene = {
  readonly config: SceneConfig
  readonly initialState: GameState
  /** All systems in order: physics first, so `game` sees fresh positions. */
  readonly step: System
}

export function createOfficeScene(): Scene {
  const tuning = DEFAULT_GAME_TUNING
  return {
    config: {
      tuning,
      levels: OFFICE_LEVELS,
      interactionRange: tuning.interaction.range,
    },
    initialState: createOfficeState(),
    step: chainSystems([
      createPhysicsSystem(DEFAULT_PHYSICS_TUNING),
      createGameSystem(tuning, OFFICE_LEVELS),
    ]),
  }
}
