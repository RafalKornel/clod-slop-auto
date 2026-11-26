import { clamp } from '../core'
import type { GameEvent } from '../core'
import { soundForEvent } from './event-sounds'
import type { SoundId } from './sound-recipe'
import { SOUND_RECIPES } from './sound-recipes'
import type { SoundOutput } from './sound-output'

export type SfxPlayerConfig = {
  readonly output: SoundOutput
  /** Monotonic clock in seconds. */
  readonly now: () => number
  readonly volume: number
  readonly muted: boolean
}

export type SfxPlayer = {
  /** Plays the sounds for this step's events, skipping any still in cooldown. */
  readonly handleEvents: (events: readonly GameEvent[]) => void
  readonly setMuted: (muted: boolean) => void
  readonly isMuted: () => boolean
  readonly setVolume: (volume: number) => void
  readonly volume: () => number
  /** Call from a user gesture (see `attachUnlockOnGesture`). */
  readonly unlock: () => void
}

export function createSfxPlayer(config: SfxPlayerConfig): SfxPlayer {
  const lastPlayed = new Map<SoundId, number>()
  let muted = config.muted
  let volume = clamp(config.volume, 0, 1)

  function play(id: SoundId): void {
    const recipe = SOUND_RECIPES[id]
    const time = config.now()
    const last = lastPlayed.get(id)
    if (last !== undefined && time - last < recipe.cooldownSeconds) return
    lastPlayed.set(id, time)
    config.output.play(recipe, volume)
  }

  return {
    handleEvents(events) {
      if (muted || volume === 0) return
      for (const event of events) play(soundForEvent(event))
    },
    setMuted(value) {
      muted = value
    },
    isMuted: () => muted,
    setVolume(value) {
      volume = clamp(value, 0, 1)
    },
    volume: () => volume,
    unlock: () => config.output.unlock(),
  }
}
