import { add, pulseSpeed } from '../core'
import type { GameState, ScreenToWorld, Vec2, WorldToScreen } from '../core'
import { cameraArea } from './apartment'
import { IDENTITY_CAMERA, createScreenToWorld, followCamera, viewZoom, worldToScreen } from './camera'
import type { Camera, ViewZoom } from './camera'
import { buildDrawList } from './draw-list'
import { floaterCommands } from './floater-commands'
import { bodySize } from './figure'
import type { Speech } from './speech-store'
import { LOOK } from './palette'
import { tooltipCommands } from './tooltip'
import type { Floater } from './floater'
import type { HitEffect } from './hit-effect'
import { cameraShake } from './impact'
import type { Impact } from './impact'
import { whipShakeOffset } from './whip-shake'
import type { WhipKick } from './whip-shake'
import { hitboxesRequested } from './hitbox-flag'
import { runDrawList } from './draw-list-runner'
import { interpolateState } from './interpolate'
import { COLORS } from './palette'
import type { RenderConfig } from './render-config'
import type { DrawCommand } from './draw-command'
import type { DrawingSurface } from './surface'
import { advanceTvPulse } from './tv-pulse'
import type { TvPulse } from './tv-pulse'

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
  /** The Maestro's line on screen, if any (see `speech-store.ts`). */
  readonly speech: Speech | null
  /** Enemy hit effects still running (see `hit-effect-store.ts`). */
  readonly hits: readonly HitEffect[]
  /** Whip impacts still running (see `impact-store.ts`). */
  readonly impacts: readonly Impact[]
  /** Whip kicks still running (see `whip-kick-store.ts`). */
  readonly whipKicks: readonly WhipKick[]
}

export type Renderer = {
  readonly render: (frame: RenderFrame) => void
  /** Applies from the next `render` call. */
  readonly setZoom: (zoom: ViewZoom) => void
  /** Camera used by the last `render` call. */
  readonly camera: () => Camera
  /** Hand this to `input` (via `engine`) for mouse aim. Follows the last drawn camera. */
  readonly screenToWorld: ScreenToWorld
  /** World to CSS pixels relative to the canvas, through the last drawn camera. For `ui` prompts. */
  readonly worldToScreen: WorldToScreen
}


/** The Maestro's line in a bubble over his head, drawn like a tooltip. */
function speechCommands(speech: Speech | null, position: Vec2, radius: number): readonly DrawCommand[] {
  if (speech === null) return []
  const anchor = { x: position.x, y: position.y - bodySize(radius) / 2 - LOOK.enemyTagGap }
  return tooltipCommands({ title: speech.text, subtitles: [] }, anchor)
}

/** `camera` moved by `shake` world units, rounded to whole pixels so sprites stay crisp. */
function shaken(camera: Camera, shake: Vec2): Camera {
  return {
    ...camera,
    offset: {
      x: camera.offset.x + Math.round(shake.x * camera.scale),
      y: camera.offset.y + Math.round(shake.y * camera.scale),
    },
  }
}

export function createRenderer(surface: DrawingSurface, config: RenderConfig): Renderer {
  let camera: Camera = IDENTITY_CAMERA
  let tvPulse: TvPulse | null = null
  let zoom: ViewZoom = { kind: 'auto' }

  return {
    render(frame) {
      const viewport = surface.viewport()
      const state = interpolateState(frame.previous, frame.current, frame.alpha)
      const followed = followCamera(
        viewport,
        cameraArea(frame.current.office.bounds, LOOK.wallMargin),
        state.player.position,
        viewZoom(zoom, viewport),
      )
      const shake = add(cameraShake(frame.impacts, frame.timeSeconds), whipShakeOffset(frame.whipKicks, frame.timeSeconds))
      camera = state.whipLab.shake ? shaken(followed, shake) : followed
      tvPulse = advanceTvPulse(tvPulse, frame.timeSeconds, pulseSpeed(config.progressPerSecond(state)))
      surface.clear(COLORS.wall)
      const debug = { showHitboxes: hitboxesRequested() }
      runDrawList(surface, camera, [
        ...buildDrawList(state, frame.timeSeconds, config, debug, frame.hits, frame.impacts, tvPulse.phase),
        ...floaterCommands(frame.floaters, frame.timeSeconds),
        ...speechCommands(frame.speech, state.player.position, state.player.radius),
      ])
    },
    setZoom: (next) => {
      zoom = next
    },
    camera: () => camera,
    worldToScreen: (point) => worldToScreen(camera, point),
    screenToWorld: createScreenToWorld({ camera: () => camera, viewport: surface.viewport }),
  }
}
