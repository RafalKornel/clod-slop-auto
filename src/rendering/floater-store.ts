import type { ClodId, GameEvent, GameState, RandomSource } from '../core'
import { floatersForEvents, launchFloater, sizeScale } from './floater'
import type { Floater, FloaterBaselines, NewFloater } from './floater'
import { incomePops } from './income-pops'
import type { IncomeTally } from './income-pops'
import type { MotivationCapacity } from './render-config'

/** How long a floating number stays on screen, in seconds, counted from when it appears. */
export const FLOATER_LIFETIME_SECONDS = 1.2

/** Each working Clod pops its own progress number this often, in seconds. */
export const PROGRESS_TICK_SECONDS = 0.5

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

/** Progress a Clod has made since its last pop-up. */
type ClodTally = {
  /** Share of the stage (0..1) gained since `lastPopAt`. */
  pending: number
  readonly lastPopAt: number
}

/**
 * Holds the floating numbers between steps and frames. Not part of the game state.
 * `random` gives each number its delay and launch direction (the engine passes
 * `Math.random`); `baselines` set the size of a regular number, and `motivationCapacity`
 * turns motivation fractions into the points shown.
 */
export function createFloaterStore(
  random: RandomSource,
  baselines: FloaterBaselines,
  motivationCapacity: MotivationCapacity,
): FloaterStore {
  let floaters: readonly Floater[] = []
  const tallies = new Map<ClodId, ClodTally>()
  const incomeTallies = new Map<ClodId, IncomeTally>()

  return {
    record(events, previous, current, nowSeconds) {
      const created = floatersForEvents(events, previous, current, baselines, motivationCapacity)
      const pops = progressPops(events, current, tallies, nowSeconds, baselines)
      const income = incomePops(events, current, incomeTallies, baselines)
      const all = [...created, ...pops, ...income]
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

/**
 * Adds each working Clod's progress from this step to its tally. A Clod whose last
 * pop-up is at least `PROGRESS_TICK_SECONDS` old pops now: a `+N.N%` number at the TV,
 * with N its share since that pop-up. Its tally then starts again.
 */
function progressPops(
  events: readonly GameEvent[],
  current: GameState,
  tallies: Map<ClodId, ClodTally>,
  nowSeconds: number,
  baselines: FloaterBaselines,
): NewFloater[] {
  const pops: NewFloater[] = []
  const { bounds } = current.office.tv
  const anchor = { x: bounds.x + bounds.width / 2, y: bounds.y + bounds.height / 2 }
  for (const event of events) {
    if (event.kind !== 'clod-progressed') continue
    const tally = tallies.get(event.clodId) ?? { pending: 0, lastPopAt: nowSeconds }
    const pending = tally.pending + event.share
    if (nowSeconds - tally.lastPopAt < PROGRESS_TICK_SECONDS) {
      tallies.set(event.clodId, { pending, lastPopAt: tally.lastPopAt })
      continue
    }
    tallies.set(event.clodId, { pending: 0, lastPopAt: nowSeconds })
    pops.push({
      kind: 'progress',
      text: `+${(pending * 100).toFixed(1)}%`,
      anchor,
      scale: sizeScale(pending, baselines.progress),
    })
  }
  return pops
}
