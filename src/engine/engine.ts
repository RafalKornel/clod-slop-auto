import type { ActionSink, StateReader, WorldToScreen } from '../core'
import { attachUnlockOnGesture, createSfxPlayer, createWebAudioOutput } from '../audio'
import { bindInput, createInputState } from '../input'
import { DEFAULT_LOOP_TUNING, createGameLoop } from '../loop'
import { createCanvasSurface, createRenderer, installHitboxFlag } from '../rendering'
import { createOfficeScene } from '../scenes'
import { createBrowserFrameScheduler } from './browser-frame-scheduler'
import { createSimulation } from './simulation'

export type Engine = {
  /** For the HUD. */
  readonly reader: StateReader
  readonly dispatch: ActionSink
  /** For HUD prompts: world to CSS px over the canvas, through the live camera. */
  readonly worldToScreen: WorldToScreen
  /** For HUD prompts: the range the game uses to resolve `interact`. */
  readonly interactionRange: number
  readonly start: () => void
  /** Stops the loop, unbinds input and detaches the audio unlock. Safe to call twice. */
  readonly teardown: () => void
}

const DEFAULT_VOLUME = 0.5

/** Browser wiring: the only place where the DOM, canvas, audio and loop meet. */
export function createEngine(canvas: HTMLCanvasElement, target: Window): Engine {
  const scene = createOfficeScene()
  installHitboxFlag(target)
  const renderer = createRenderer(createCanvasSurface(canvas), {
    interactionRange: scene.config.interactionRange,
    hitBoxes: scene.config.hitBoxes,
  })
  const input = createInputState(renderer.screenToWorld)
  const simulation = createSimulation({
    initialState: scene.initialState,
    system: scene.step,
    actionSource: input,
    random: Math.random,
  })
  const sfx = createSfxPlayer({
    output: createWebAudioOutput(() => new AudioContext()),
    now: () => performance.now() / 1000,
    volume: DEFAULT_VOLUME,
    muted: false,
  })

  const unbindInput = bindInput(target, canvas, input)
  const detachAudioUnlock = attachUnlockOnGesture(target, sfx.unlock)

  const loop = createGameLoop({
    scheduler: createBrowserFrameScheduler(target),
    tuning: DEFAULT_LOOP_TUNING,
    callbacks: {
      step: (stepSeconds) => {
        sfx.handleEvents(simulation.step(stepSeconds))
      },
      render: (alpha) => {
        const { previous, current } = simulation.frame()
        renderer.render({
          previous,
          current,
          alpha,
          timeSeconds: performance.now() / 1000,
        })
      },
    },
  })

  let tornDown = false
  return {
    reader: simulation.reader,
    dispatch: simulation.dispatch,
    worldToScreen: renderer.worldToScreen,
    interactionRange: scene.config.interactionRange,
    start: () => {
      if (!tornDown) loop.start()
    },
    teardown: () => {
      if (tornDown) return
      tornDown = true
      loop.stop()
      unbindInput()
      detachAudioUnlock()
    },
  }
}
