import type { GameState, Rect, ScreenToWorld } from '../core'
import { IDENTITY_CAMERA, createScreenToWorld, fitCamera } from './camera'
import type { Camera } from './camera'
import { buildDrawList } from './draw-list'
import { runDrawList } from './draw-list-runner'
import { interpolateState } from './interpolate'
import { COLORS, LOOK } from './palette'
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
}

export type Renderer = {
  readonly render: (frame: RenderFrame) => void
  /** Camera used by the last `render` call. */
  readonly camera: () => Camera
  /** Hand this to `input` (via `engine`) for mouse aim. Follows the last drawn camera. */
  readonly screenToWorld: ScreenToWorld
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

export function createRenderer(surface: DrawingSurface): Renderer {
  let camera: Camera = IDENTITY_CAMERA

  return {
    render(frame) {
      const viewport = surface.viewport()
      camera = fitCamera(viewport, visibleArea(frame.current))
      surface.clear(COLORS.wall)
      const state = interpolateState(frame.previous, frame.current, frame.alpha)
      runDrawList(surface, camera, buildDrawList(state, frame.timeSeconds))
    },
    camera: () => camera,
    screenToWorld: createScreenToWorld({ camera: () => camera, viewport: surface.viewport }),
  }
}
