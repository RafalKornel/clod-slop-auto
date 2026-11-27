import type { ClodId, GameEvent, GameState, RandomSource } from '../core'
import { createBaselineTracker } from './baseline-tracker'
import type { BaselineTracker } from './baseline-tracker'
import { floatersForEvents, launchFloater } from './floater'
import type { Floater, FloaterBaselines, NewFloater } from './floater'
import { incomePops } from './income-pops'
import type { IncomeTally } from './income-pops'
import { subagentPops } from './subagent-pops'
import { theftPops } from './theft-pops'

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
 * `Math.random`); `baselines` are the fixed sizes a regular number starts from (the store
 * tracks rolling averages above them, see `baseline-tracker.ts`).
 */
export function createFloaterStore(random: RandomSource, baselines: FloaterBaselines): FloaterStore {
  let floaters: readonly Floater[] = []
  const incomeTallies = new Map<ClodId, IncomeTally>()
  const tracker = createBaselineTracker(baselines)
  // Their own averages, so many small subagent hits do not enlarge the Clods' token numbers.
  const subagentTracker = createBaselineTracker(baselines)
  // Its own average, so stolen shares do not change the size of the progress numbers.
  const theftTracker = createBaselineTracker(baselines)

  return {
    record(events, previous, current, nowSeconds) {
      const created = floatersForEvents(events, previous, current, tracker)
      const pops = progressPops(events, current, tracker)
      const income = incomePops(events, current, incomeTallies, tracker)
      const swarm = subagentPops(events, previous, current, subagentTracker)
      const theft = theftPops(events, current, theftTracker)
      const all = [...created, ...pops, ...income, ...swarm, ...theft]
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
 * One percent number at the TV for each progress event: `+N.N%` for `clod-progressed` (one per
 * progress tick of a working Clod) and `+N.NN%` for `office-progressed` (one per office tick, in
 * the `tokens` progress mode, where later stages are slow enough to need the second decimal).
 * Both already carry the whole tick's share.
 */
function progressPops(
  events: readonly GameEvent[],
  current: GameState,
  tracker: BaselineTracker,
): NewFloater[] {
  const pops: NewFloater[] = []
  const { bounds } = current.office.tv
  const anchor = { x: bounds.x + bounds.width / 2, y: bounds.y + bounds.height / 2 }
  for (const event of events) {
    if (event.kind !== 'clod-progressed' && event.kind !== 'office-progressed') continue
    const decimals = event.kind === 'office-progressed' ? 2 : 1
    pops.push({
      kind: 'progress',
      text: `+${(event.share * 100).toFixed(decimals)}%`,
      anchor,
      scale: tracker.scale('progress', event.share),
      critical: event.critical,
    })
  }
  return pops
}
