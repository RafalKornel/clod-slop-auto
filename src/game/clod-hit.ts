import { clamp } from '../core'
import type { Clod, GameEvent } from '../core'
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
 *   from the motivation before the hit. A fleeing Clod starts walking back to its
 *   seat (a returning Clod keeps walking). A distracted Clod stays distracted.
 */
export function hitClod(
  clod: Clod,
  tuning: GameTuning['whip'],
  effects: TierEffects,
): ClodHit {
  if (clod.activity.kind === 'rate-limited') {
    return { clod, events: [], tokens: 0 }
  }
  if (clod.motivation >= effects.rateLimitFrom) {
    return {
      clod: {
        ...clod,
        activity: { kind: 'rate-limited', remainingSeconds: effects.rateLimitSeconds },
      },
      events: [{ kind: 'clod-rate-limited', clodId: clod.id }],
      tokens: 0,
    }
  }
  const tokens = tokensForHit(clod.motivation, tuning, effects.tokenMultiplier)
  const activity =
    clod.activity.kind === 'fleeing'
      ? { kind: 'returning' as const, position: clod.activity.position }
      : clod.activity
  return {
    clod: {
      ...clod,
      motivation: clamp(clod.motivation + effects.refillPerHit, 0, 1),
      activity,
    },
    events: [{ kind: 'clod-whipped', clodId: clod.id, tokensEarned: tokens }],
    tokens,
  }
}
