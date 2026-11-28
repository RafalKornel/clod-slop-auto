import type { GameEvent, GameState } from '../core'
import { hitEffectLifetime } from './hit-effect'
import type { HitEffect } from './hit-effect'
import { hitEffectsForEvents } from './hit-effect-events'

export type HitEffectStore = {
  /** Adds the hit effects for one simulation step. `nowSeconds` is the clock the renderer reads. */
  readonly record: (
    events: readonly GameEvent[],
    previous: GameState,
    current: GameState,
    nowSeconds: number,
  ) => void
  /** Effects still running at `nowSeconds`. Expired ones are dropped for good. */
  readonly live: (nowSeconds: number) => readonly HitEffect[]
}

/** An enemy can have one effect per kind of target, so a push on the player never cuts a Clod's flash short. */
function keyOf(effect: HitEffect): string {
  return `${effect.enemyId}:${effect.target.kind}`
}

/**
 * Holds the hit effects between steps and frames. Not part of the game state.
 * A newer effect replaces the older one of the same enemy and kind of target.
 */
export function createHitEffectStore(): HitEffectStore {
  let effects = new Map<string, HitEffect>()

  return {
    record(events, previous, current, nowSeconds) {
      for (const effect of hitEffectsForEvents(events, previous, current, nowSeconds)) {
        effects.set(keyOf(effect), effect)
      }
    },
    live(nowSeconds) {
      const running = [...effects.values()].filter(
        (effect) => nowSeconds - effect.startedAt < hitEffectLifetime(effect),
      )
      effects = new Map(running.map((effect) => [keyOf(effect), effect]))
      return running
    },
  }
}
