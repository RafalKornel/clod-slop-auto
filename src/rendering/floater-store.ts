import type { GameEvent, GameState, RandomSource } from '../core'
import { launchFloater, floatersForEvents, progressFloater } from './floater'
import type { FloaterBaselines } from './floater'
import type { Floater } from './floater'

/** How long a floating number stays on screen, in seconds, counted from when it appears. */
export const FLOATER_LIFETIME_SECONDS = 1.2

export type FloaterStore = {
  /** Adds the floaters for one simulation step. `nowSeconds` is the clock the renderer reads. */
  readonly record: (
    events: readonly GameEvent[],
    previous: GameState,
    current: GameState,
    nowSeconds: number,
  ) => void
  /** Floaters still on screen at `nowSeconds`, including ones waiting out their delay. Expired ones are dropped for good. */
  readonly live: (nowSeconds: number) => readonly Floater[]
}

/**
 * Holds the floating numbers between steps and frames. Not part of the game state.
 * `random` gives each number its delay and launch direction (the engine passes
 * `Math.random`); `baselines` set the size of a regular number.
 */
export function createFloaterStore(random: RandomSource, baselines: FloaterBaselines): FloaterStore {
  let floaters: readonly Floater[] = []
  let pendingProgress = 0

  return {
    record(events, previous, current, nowSeconds) {
      const created = floatersForEvents(events, previous, current, baselines)
      const progress = progressFloater(previous, current, pendingProgress, baselines.progress)
      pendingProgress = progress.pendingPercent
      const all = progress.floater === null ? created : [...created, progress.floater]
      floaters = [...floaters, ...all.map((floater) => launchFloater(floater, nowSeconds, random))]
    },
    live(nowSeconds) {
      floaters = floaters.filter(
        (floater) => nowSeconds - floater.bornAt < FLOATER_LIFETIME_SECONDS,
      )
      return floaters
    },
  }
}
