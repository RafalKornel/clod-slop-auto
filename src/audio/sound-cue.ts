import type { SoundId } from './sound-recipe'

/** A sound to play, with a pitch multiplier (1 = the recipe as written). */
export type SoundCue = {
  readonly id: SoundId
  readonly pitch: number
}
