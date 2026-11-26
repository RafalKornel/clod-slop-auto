import type { SoundRecipe } from './sound-recipe'

/** Port to the sound hardware. The Web Audio adapter implements it; tests use a recorder. */
export type SoundOutput = {
  /** Starts the recipe now at the given overall volume (0..1). Silently dropped while locked. */
  readonly play: (recipe: SoundRecipe, volume: number) => void
  /** Resumes audio after a user gesture. Safe to call repeatedly. */
  readonly unlock: () => void
}
