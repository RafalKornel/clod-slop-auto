import type { GameEvent, GameState } from '../core'
import { impactLifetime } from './impact'
import type { Impact } from './impact'
import { impactsForEvents } from './impact-events'

/** Most impacts kept at once; a big spin over a full office stays cheap to draw. */
const MAX_IMPACTS = 64

export type ImpactStore = {
  /** Adds the whip impacts of one simulation step. `nowSeconds` is the clock the renderer reads. */
  readonly record: (
    events: readonly GameEvent[],
    previous: GameState,
    current: GameState,
    nowSeconds: number,
  ) => void
  /** Impacts still running at `nowSeconds`. Expired ones are dropped for good. */
  readonly live: (nowSeconds: number) => readonly Impact[]
}

/** Holds whip impacts between steps and frames. Not part of the game state. */
export function createImpactStore(): ImpactStore {
  let impacts: readonly Impact[] = []
  return {
    record(events, previous, current, nowSeconds) {
      const added = impactsForEvents(events, previous, current, nowSeconds)
      if (added.length > 0) impacts = [...impacts, ...added].slice(-MAX_IMPACTS)
    },
    live(nowSeconds) {
      impacts = impacts.filter((impact) => nowSeconds - impact.startedAt < impactLifetime(impact))
      return impacts
    },
  }
}
