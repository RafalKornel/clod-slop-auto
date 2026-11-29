import type { RandomSource, SwarmBag, TrollLevel } from '../core'
import { TROLL_LEVELS, pickTrollLevel } from './troll-level'
import type { TrollWave } from './tuning'

/** The level of the next troll, and the swarm bag it leaves behind. */
export type NextTroll = {
  readonly level: TrollLevel
  readonly swarm: SwarmBag
}

/** One whole mix of a swarm: each level as many times as its count. */
function fullMix(counts: Readonly<Record<TrollLevel, number>>): readonly TrollLevel[] {
  return TROLL_LEVELS.flatMap((level) => Array.from({ length: counts[level] }, () => level))
}

/**
 * The level of the next troll of `wave`. It draws `random` once:
 * - `random`: by the level weights; the bag stays as it is;
 * - `swarm`: any troll still in the bag, taken out of it, so every full mix comes in a random
 *   order. A new mix starts when the bag is empty or belongs to another office level.
 */
export function nextTroll(
  wave: TrollWave,
  swarm: SwarmBag,
  officeLevel: number,
  random: RandomSource,
): NextTroll {
  const roll = random()
  switch (wave.kind) {
    case 'random':
      return { level: pickTrollLevel(roll, wave.levelWeights), swarm }
    case 'swarm': {
      const stale = swarm.officeLevel !== officeLevel || swarm.remaining.length === 0
      const bag = stale ? fullMix(wave.counts) : swarm.remaining
      const index = Math.max(0, Math.min(bag.length - 1, Math.floor(roll * bag.length)))
      // An all-zero mix has nothing to take: level 1 comes.
      const level = bag[index] ?? 1
      return { level, swarm: { officeLevel, remaining: bag.filter((_, other) => other !== index) } }
    }
  }
}
