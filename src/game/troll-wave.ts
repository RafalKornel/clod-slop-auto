import type { RandomSource, TrollLevel } from '../core'
import { pickGroupSize } from './group-size'
import { TROLL_LEVELS, pickTrollLevel } from './troll-level'
import type { TrollWave } from './tuning'

/** One troll a wave is about to send: its level, and the rolls for the Clod it takes and its variant. */
export type PlannedTroll = {
  readonly level: TrollLevel
  readonly clodRoll: number
  readonly variantRoll: number
}

/**
 * The trolls of one wave, before the cap on trolls in the office. It draws `random` for all of
 * them in this order:
 * - `random`: group size, then for each troll Clod choice, variant, level (1 + 3 * size draws);
 * - `swarm`: for each troll Clod choice, variant (2 * size draws). Its trolls are listed
 *   biggest level first, so a cap cuts the smallest ones.
 */
export function planWave(wave: TrollWave, random: RandomSource): readonly PlannedTroll[] {
  const planned: PlannedTroll[] = []
  switch (wave.kind) {
    case 'random': {
      const size = pickGroupSize(random(), wave.groupSizeWeights)
      for (let index = 0; index < size; index++) {
        const clodRoll = random()
        const variantRoll = random()
        const level = pickTrollLevel(random(), wave.levelWeights)
        planned.push({ level, clodRoll, variantRoll })
      }
      return planned
    }
    case 'swarm': {
      for (const level of [...TROLL_LEVELS].reverse()) {
        for (let index = 0; index < wave.counts[level]; index++) {
          const clodRoll = random()
          const variantRoll = random()
          planned.push({ level, clodRoll, variantRoll })
        }
      }
      return planned
    }
  }
}
