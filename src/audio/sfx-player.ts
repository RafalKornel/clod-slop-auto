import { clamp } from '../core'
import type { GameEvent } from '../core'
import { cueForEvent } from './event-sounds'
import { pitchShift } from './pitch-shift'
import type { SoundCue } from './sound-cue'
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

  function play(cue: SoundCue): void {
    const recipe = SOUND_RECIPES[cue.id]
    const time = config.now()
    const last = lastPlayed.get(cue.id)
    if (last !== undefined && time - last < recipe.cooldownSeconds) return
    lastPlayed.set(cue.id, time)
    config.output.play(pitchShift(recipe, cue.pitch), volume)
  }

  return {
    handleEvents(events) {
      if (muted || volume === 0) return
      // Burst rule: one play per sound per call (for example one whip hitting
      // several Clods), at the highest pitch asked for. Map keeps first-seen order.
      const merged = new Map<SoundId, SoundCue>()
      for (const event of events) {
        const cue = cueForEvent(event)
        if (cue === null) continue
        const existing = merged.get(cue.id)
        if (existing === undefined || cue.pitch > existing.pitch) merged.set(cue.id, cue)
      }
      for (const cue of merged.values()) play(cue)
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
