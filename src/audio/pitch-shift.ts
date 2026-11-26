import type { SoundRecipe } from './sound-recipe'

/** The recipe with every voice's frequency (noise filter included) scaled by `pitch`. */
export function pitchShift(recipe: SoundRecipe, pitch: number): SoundRecipe {
  if (pitch === 1) return recipe
  return {
    ...recipe,
    voices: recipe.voices.map((v) => ({
      ...v,
      startHz: v.startHz * pitch,
      endHz: v.endHz * pitch,
    })),
  }
}
