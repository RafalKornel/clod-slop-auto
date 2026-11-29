import type { ActionSink, Enemy, GameState, IncomeMultiplier, MenuControl, ProgressRate, StateReader, TierRates, WorldToScreen } from '../core'
import { TUTORIAL_OFF, startTutorial } from '../core'
import { attachUnlockOnGesture, createSfxPlayer, createWebAudioOutput } from '../audio'
import { bindInput, createInputState } from '../input'
import type { TouchInput } from '../input'
import { DEFAULT_LOOP_TUNING, createGameLoop } from '../loop'
import {
  createCanvasSurface,
  createFloaterStore,
  createSpeechStore,
  createHitEffectStore,
  createImpactStore,
  createRenderer,
  createWhipKickStore,
  installHitboxFlag,
} from '../rendering'
import type { ViewZoom } from '../rendering'
import { createOfficeScene } from '../scenes'
import { createBrowserFrameScheduler } from './browser-frame-scheduler'
import { hitStopSeconds } from './hit-stop'
import { createSimulation } from './simulation'
import { createTutorialWriter, readTutorial } from './tutorial-storage'
import { restoreGame } from './game-save'
import { clearSavedGame, createGameWriter, readSavedGame } from './game-save-storage'
import { createMenuControl } from './menu-control'
import { readSoundOn, writeSoundOn } from './sound-storage'

export type Engine = {
  /** For the HUD. */
  readonly reader: StateReader
  readonly dispatch: ActionSink
  /** For the menus: title, pause and new game confirmation, and the sound setting. */
  readonly menu: MenuControl
  /** For the HUD's on-screen controls. */
  readonly touch: TouchInput
  /** For the HUD's phone zoom: how far the camera zooms in. */
  readonly setZoom: (zoom: ViewZoom) => void
  /** For HUD prompts: world to CSS px over the canvas, through the live camera. */
  readonly worldToScreen: WorldToScreen
  /** For HUD prompts: the range the game uses to resolve `interact`. */
  readonly interactionRange: number
  /** For the HUD's nearest Clod mark: how far the whip reaches a Clod now. */
  readonly clodReach: (state: GameState) => number
  /** For the HUD's red over an attacked Clod: seconds between an enemy's hits. */
  readonly hitInterval: (enemy: Enemy) => number
  /** For the HUD's token income line: tokens per second of a working Clod, per tier. */
  readonly tokenRates: TierRates
  /** For the HUD's token income line: multiplier on all income. */
  readonly incomeMultiplier: IncomeMultiplier
  /** For the HUD's token income line: multiplier on a frenzied Clod's tokens per second. */
  readonly frenzyIncomeMultiplier: number
  /** For the HUD's progress rate line. */
  readonly tokenProgressRate: ProgressRate
  /** For the HUD's DMCA line: progress DMCA agents remove per second. */
  readonly progressStealRate: ProgressRate
  readonly start: () => void
  /** Stops the loop, unbinds input and detaches the audio unlock. Safe to call twice. */
  readonly teardown: () => void
}

const DEFAULT_VOLUME = 0.5
/** Seconds between saves while playing. A reload loses at most this much progress. */
const SAVE_INTERVAL_SECONDS = 2

/** Browser wiring: the only place where the DOM, canvas, audio and loop meet. */
export function createEngine(canvas: HTMLCanvasElement, target: Window): Engine {
  const scene = createOfficeScene()
  installHitboxFlag(target)
  const renderer = createRenderer(createCanvasSurface(canvas), {
    interactionRange: scene.config.interactionRange,
    hitBoxes: scene.config.hitBoxes,
    whip: scene.config.whipTimings,
    progressPerSecond: scene.config.tokenProgressRate,
  })
  const input = createInputState(renderer.screenToWorld)
  const store = () => target.localStorage
  const savedGame = readSavedGame(store)
  const restored =
    savedGame === null
      ? null
      : restoreGame(savedGame, scene.initialState, scene.config.tuning, scene.config.levels)
  const simulation = createSimulation({
    initialState: (restored ?? scene.initialState).withTutorial(readTutorial(store)),
    system: scene.step,
    actionSource: input,
    random: Math.random,
  })
  const writeTutorial = createTutorialWriter(store)
  const detachTutorialSave = simulation.reader.subscribe(() => {
    writeTutorial(simulation.reader.getState().tutorial)
  })
  const writeGame = createGameWriter(store)
  const saveGame = () => {
    // Nothing is saved before the game is started, so a visit that stops at the title leaves no
    // save to continue.
    const { screen } = menu.getState()
    if (screen === 'title' || screen === 'title-confirm-new-game') return
    writeGame(simulation.reader.getState())
  }
  // The state changes every step, so the game is saved on a timer and once more when the page goes.
  const saveTimer = target.setInterval(saveGame, SAVE_INTERVAL_SECONDS * 1000)
  target.addEventListener('pagehide', saveGame)
  const floaters = createFloaterStore(Math.random, scene.config.floaterBaselines)
  const speech = createSpeechStore(Math.random)
  const hitEffects = createHitEffectStore()
  const impacts = createImpactStore()
  const whipKicks = createWhipKickStore()
  /** Clock seconds until which the simulation is frozen by a hit-stop. */
  let frozenUntil = 0
  const soundOn = readSoundOn(store)
  const sfx = createSfxPlayer({
    output: createWebAudioOutput(() => new AudioContext()),
    now: () => performance.now() / 1000,
    volume: DEFAULT_VOLUME,
    muted: !soundOn,
  })
  const menu = createMenuControl({
    soundOn,
    hasSave: restored !== null,
    setSoundOn: (on) => {
      sfx.setMuted(!on)
      writeSoundOn(store, on)
    },
    toggleTutorials: () => {
      const state = simulation.reader.getState()
      simulation.replace(
        state.withTutorial(state.tutorial.kind === 'off' ? startTutorial([]) : TUTORIAL_OFF),
      )
    },
    newGame: () => {
      // Tutorials stay off if they were off; if they run, they start from the first lesson.
      const { tutorial } = simulation.reader.getState()
      clearSavedGame(store)
      simulation.replace(
        scene.initialState.withTutorial(tutorial.kind === 'off' ? TUTORIAL_OFF : startTutorial([])),
      )
    },
    resetInput: () => {
      input.releaseAll()
      input.takeActions()
    },
  })

  const unbindInput = bindInput(target, canvas, input)
  const detachAudioUnlock = attachUnlockOnGesture(target, sfx.unlock)

  const loop = createGameLoop({
    scheduler: createBrowserFrameScheduler(target),
    tuning: DEFAULT_LOOP_TUNING,
    callbacks: {
      step: (stepSeconds) => {
        // A menu is up: the world stands still and presses made meanwhile are dropped.
        if (menu.getState().screen !== 'playing') {
          input.takeActions()
          return
        }
        const now = performance.now() / 1000
        // Hit-stop: the steps due during a freeze are dropped, so the game pauses for real.
        if (now < frozenUntil) return
        const events = simulation.step(stepSeconds)
        sfx.handleEvents(events)
        const { previous, current } = simulation.frame()
        floaters.record(events, previous, current, now)
        speech.record(events, now)
        hitEffects.record(events, previous, current, now)
        impacts.record(events, previous, current, now)
        whipKicks.record(events, current, now)
        if (current.whipLab.hitStop) frozenUntil = Math.max(frozenUntil, now + hitStopSeconds(events))
      },
      render: (alpha) => {
        const { previous, current } = simulation.frame()
        const timeSeconds = performance.now() / 1000
        const paused = menu.getState().screen !== 'playing'
        renderer.render({
          previous,
          current,
          // Frozen or in a menu: hold the latest state instead of blending towards it.
          alpha: paused || timeSeconds < frozenUntil ? 1 : alpha,
          timeSeconds,
          floaters: floaters.live(timeSeconds),
          speech: speech.live(timeSeconds),
          hits: hitEffects.live(timeSeconds),
          impacts: impacts.live(timeSeconds),
          whipKicks: whipKicks.live(timeSeconds),
        })
      },
    },
  })

  let tornDown = false
  return {
    reader: simulation.reader,
    dispatch: simulation.dispatch,
    menu,
    touch: input,
    setZoom: renderer.setZoom,
    worldToScreen: renderer.worldToScreen,
    interactionRange: scene.config.interactionRange,
    clodReach: scene.config.clodReach,
    hitInterval: scene.config.hitInterval,
    tokenRates: scene.config.tokenRates,
    incomeMultiplier: scene.config.incomeMultiplier,
    frenzyIncomeMultiplier: scene.config.frenzyIncomeMultiplier,
    tokenProgressRate: scene.config.tokenProgressRate,
    progressStealRate: scene.config.progressStealRate,
    start: () => {
      if (!tornDown) loop.start()
    },
    teardown: () => {
      if (tornDown) return
      tornDown = true
      loop.stop()
      unbindInput()
      detachAudioUnlock()
      detachTutorialSave()
      target.clearInterval(saveTimer)
      target.removeEventListener('pagehide', saveGame)
      saveGame()
    },
  }
}
