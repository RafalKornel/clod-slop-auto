import type { GameState, Pointer, Rect, ScreenToWorld, WorldToScreen } from '../core'
import { IDENTITY_CAMERA, chooseZoom, clientToWorld, createScreenToWorld, followCamera, worldToScreen } from './camera'
import type { Camera } from './camera'
import { buildDrawList } from './draw-list'
import { floaterCommands } from './floater-commands'
import type { Floater } from './floater'
import type { HitEffect } from './hit-effect'
import { hitboxesRequested } from './hitbox-flag'
import { runDrawList } from './draw-list-runner'
import { interpolateState } from './interpolate'
import { COLORS, LOOK } from './palette'
import type { Hover, RenderConfig } from './render-config'
import type { DrawingSurface } from './surface'

export type RenderFrame = {
  /** State after the step before last. */
  readonly previous: GameState
  /** Latest state. */
  readonly current: GameState
  /** From `loop`'s `render(alpha)`: 0 draws `previous`, 1 draws `current`. */
  readonly alpha: number
  /** Real or accumulated seconds; drives cosmetic animation only. */
  readonly timeSeconds: number
  /** Floating numbers still on screen (see `floater-store.ts`). */
  readonly floaters: readonly Floater[]
  /** Enemy hit effects still running (see `hit-effect-store.ts`). */
  readonly hits: readonly HitEffect[]
  /** The mouse over the canvas: a Clod under it shows its tooltip. */
  readonly pointer: Pointer
}

export type Renderer = {
  readonly render: (frame: RenderFrame) => void
  /** Camera used by the last `render` call. */
  readonly camera: () => Camera
  /** Hand this to `input` (via `engine`) for mouse aim. Follows the last drawn camera. */
  readonly screenToWorld: ScreenToWorld
  /** World to CSS pixels relative to the canvas, through the last drawn camera. For `ui` prompts. */
  readonly worldToScreen: WorldToScreen
}

function visibleArea(state: GameState): Rect {
  const { bounds } = state.office
  const margin = LOOK.wallMargin
  return {
    x: bounds.x - margin,
    y: bounds.y - margin,
    width: bounds.width + margin * 2,
    height: bounds.height + margin * 2,
  }
}

export function createRenderer(surface: DrawingSurface, config: RenderConfig): Renderer {
  let camera: Camera = IDENTITY_CAMERA

  return {
    render(frame) {
      const viewport = surface.viewport()
      const state = interpolateState(frame.previous, frame.current, frame.alpha)
      camera = followCamera(
        viewport,
        visibleArea(frame.current),
        state.player.position,
        chooseZoom(viewport),
      )
      surface.clear(COLORS.wall)
      const debug = { showHitboxes: hitboxesRequested() }
      const hover: Hover =
        frame.pointer.kind === 'over'
          ? { kind: 'at', point: clientToWorld(camera, surface.viewport(), frame.pointer.client) }
          : { kind: 'none' }
      runDrawList(surface, camera, [
        ...buildDrawList(state, frame.timeSeconds, config, debug, frame.hits, hover),
        ...floaterCommands(frame.floaters, frame.timeSeconds),
      ])
    },
    camera: () => camera,
    worldToScreen: (point) => worldToScreen(camera, point),
    screenToWorld: createScreenToWorld({ camera: () => camera, viewport: surface.viewport }),
  }
}
