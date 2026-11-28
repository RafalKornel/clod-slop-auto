import type { GameEvent, GameState } from '../core'
import { whipKicksForEvents } from './whip-shake'
import type { WhipKick } from './whip-shake'

/** Most kicks kept at once; a fast flurry of swings stays cheap to draw. */
const MAX_KICKS = 32

export type WhipKickStore = {
  /** Adds the whip kicks of one simulation step. `nowSeconds` is the clock the renderer reads. */
  readonly record: (events: readonly GameEvent[], current: GameState, nowSeconds: number) => void
  /** Kicks still running at `nowSeconds`. Expired ones are dropped for good. */
  readonly live: (nowSeconds: number) => readonly WhipKick[]
}

/** Holds whip kicks between steps and frames. Not part of the game state. */
export function createWhipKickStore(): WhipKickStore {
  let kicks: readonly WhipKick[] = []
  return {
    record(events, current, nowSeconds) {
      const added = whipKicksForEvents(events, current, nowSeconds)
      if (added.length > 0) kicks = [...kicks, ...added].slice(-MAX_KICKS)
    },
    live(nowSeconds) {
      kicks = kicks.filter((kick) => nowSeconds - kick.startedAt < kick.seconds)
      return kicks
    },
  }
}
