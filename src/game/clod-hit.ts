import { clamp } from '../core'
import type { Clod, GameEvent, RandomSource } from '../core'
import { capacityUnits } from './capacity'
import { spreadBy } from './randomness'
import type { GameTuning, TierEffects } from './tuning'

export type ClodHit = {
  readonly clod: Clod
  readonly events: readonly GameEvent[]
  readonly tokens: number
}

/**
 * Tokens for one hit: grow linearly as motivation falls, scaled by the tier's
 * payout multiplier, at least `minTokensPerHit` so even a nearly full Clod
 * pays a little.
 */
export function tokensForHit(
  motivation: number,
  tuning: GameTuning['whip'],
  tokenMultiplier: number,
): number {
  const scaled = Math.round(
    tuning.maxTokens * tokenMultiplier * (1 - clamp(motivation, 0, 1)),
  )
  return Math.max(tuning.minTokensPerHit, scaled)
}

/**
 * One whip hit on a Clod.
 * - Rate-limited: ignored.
 * - Motivation at or above the tier's `rateLimitFrom` before the hit: rate-limited, no pay.
 * - Otherwise: motivation rises by the tier's `refillPerHit` (up to 1), tokens are paid
 *   from the motivation before the hit. The refill is in points, so it is divided by the
 *   Clod's capacity. Both get a random spread (`tuning.randomness`).
 *   A fleeing Clod starts walking back to its seat (a returning Clod keeps walking).
 */
export function hitClod(
  clod: Clod,
  tuning: GameTuning['whip'],
  effects: TierEffects,
  random: RandomSource,
): ClodHit {
  if (clod.isRateLimited) {
    return { clod, events: [], tokens: 0 }
  }
  if (clod.motivation >= effects.rateLimitFrom) {
    return {
      clod: clod.rateLimitedFor(effects.rateLimitSeconds),
      events: [{ kind: 'clod-rate-limited', clodId: clod.id }],
      tokens: 0,
    }
  }
  const payout = tokensForHit(clod.motivation, tuning, effects.tokenMultiplier)
  const tokens = Math.max(
    tuning.minTokensPerHit,
    Math.round(spreadBy(payout, tuning.randomness.tokens, random)),
  )
  const refill =
    spreadBy(effects.refillPerHit, tuning.randomness.motivationGain, random) /
    capacityUnits(effects.motivationCapacity)
  const motivation = clamp(clod.motivation + refill, 0, 1)
  return {
    clod: clod.withMotivation(motivation).startWalkingBack(),
    events: [
      {
        kind: 'clod-whipped',
        clodId: clod.id,
        tokensEarned: tokens,
        motivationGained: motivation - clod.motivation,
      },
    ],
    tokens,
  }
}
