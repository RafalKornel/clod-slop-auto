import type { GameEvent, RandomSource } from '../core'
/** The Maestro's lines, from the forum jokes in `INSIDE_JOKES.md`. Shown now and then on a whip crack. */
export const MAESTRO_LINES: readonly [string, ...string[]] = [
  'faster',
  'not my tempo',
  'more fps',
  'were you underwording or overwording',
  'rushing or dragging?',
  'from the top. again.',
  'thats a tempo, not a feeling',
  'the clods are not tapping in time',
]

/** Chance per whip crack that the Maestro says something. */
export const MAESTRO_LINE_CHANCE = 0.06

/** How long one of the Maestro's lines stays up, in seconds, counted from when it appears. */
export const SPEECH_LIFETIME_SECONDS = 2

/** A line the Maestro says right now. */
export type Speech = {
  readonly text: string
  /** Clock seconds when it appeared. */
  readonly bornAt: number
}

export type SpeechStore = {
  /** Records the events of one simulation step. A new line replaces the one on screen: one at a time. */
  readonly record: (events: readonly GameEvent[], nowSeconds: number) => void
  /** The line on screen at `nowSeconds`, or null. */
  readonly live: (nowSeconds: number) => Speech | null
}

/**
 * Holds the Maestro's lines between steps and frames. Each whip crack rolls `random` for the
 * chance to speak and, on a hit, once more for which line.
 */
export function createSpeechStore(random: RandomSource): SpeechStore {
  let speech: Speech | null = null
  return {
    record(events, nowSeconds) {
      for (const event of events) {
        if (event.kind !== 'whip-cracked') continue
        if (random() >= MAESTRO_LINE_CHANCE) continue
        const index = Math.min(MAESTRO_LINES.length - 1, Math.floor(random() * MAESTRO_LINES.length))
        speech = { text: MAESTRO_LINES[index] ?? MAESTRO_LINES[0], bornAt: nowSeconds }
      }
    },
    live(nowSeconds) {
      if (speech !== null && nowSeconds - speech.bornAt >= SPEECH_LIFETIME_SECONDS) speech = null
      return speech
    },
  }
}
