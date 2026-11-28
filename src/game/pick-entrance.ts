import type { Entrance, Entrances, RandomSource } from '../core'

/**
 * Where the next visitors appear: any of the entrances, evenly. Draws `random` once, but only
 * when there is more than one to choose from.
 */
export function pickEntrance(entrances: Entrances, random: RandomSource): Entrance {
  const [first] = entrances
  if (entrances.length === 1) return first
  const index = Math.min(entrances.length - 1, Math.max(0, Math.floor(random() * entrances.length)))
  return entrances[index] ?? first
}
