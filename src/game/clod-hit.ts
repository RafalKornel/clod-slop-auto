import { clamp } from '../core'
import type { Clod, GameEvent, RandomSource } from '../core'
import { capacityUnits } from './capacity'
import { rollCritical } from './critical'
import { spreadBy } from './randomness'
import { spawnCount } from './subagent-spawn'
import type { GameTuning, TierEffects } from './tuning'

export type ClodHit = {
  readonly clod: Clod
  readonly events: readonly GameEvent[]
  readonly tokens: number
  /** A spawn roll on a Clod that was already frenzied before the hit. */
  readonly subagentsToSpawn: number
}

/**
 * Tokens for one hit before spread and criticals: the whip level's tokens, scaled by
 * `multiplier` (the tier's payout, and frenzy), rounded, at least `minTokensPerHit`.
 */
export function tokensForHit(
  whipLevel: number,
  tuning: GameTuning['whip'],
  multiplier: number,
): number {
  const { tokensByLevel } = tuning
  // The level is clamped into the list, so the fallback only satisfies the type checker.
  const base = tokensByLevel[clamp(whipLevel, 0, tokensByLevel.length - 1)] ?? tokensByLevel[0]
  return Math.max(tuning.minTokensPerHit, Math.round(base * multiplier))
}

/**
 * One whip hit on a Clod.
 * - Rate-limited: ignored.
 * - Otherwise: motivation rises by the tier's `refillPerHit` (up to 1), and tokens are paid
 *   for the whip level (`whipSteps`), times the tier's multiplier and, for a frenzied Clod,
 *   the frenzy whip multiplier. Motivation does not change the pay. The refill is in points,
 *   so it is divided by the Clod's capacity. Both get a random spread (`tuning.randomness`).
 *   Then tokens and motivation each roll for a critical hit (`tuning.critical`, scaled by the
 *   whip level): a critical multiplies its result. Tokens roll before motivation.
 *   A fleeing Clod starts walking back to its seat (a returning Clod keeps walking).
 * - A hit that leaves a calm Clod's motivation full starts its frenzy. That hit pays the
 *   normal amount.
 * - A Clod already frenzied before the hit spawns a subagent (see `subagent-spawn.ts`) with
 *   `subagents.spawnChance`, rolled after the critical rolls. Criticals do not affect it, and the
 *   hit that starts a frenzy never does.
 *
 * Hits no longer rate-limit: the rate-limited state and the tier's `rateLimitFrom` and
 * `rateLimitSeconds` are unused, kept for a later mechanic.
 */
export function hitClod(
  clod: Clod,
  tuning: GameTuning['whip'],
  effects: TierEffects,
  critical: GameTuning['critical'],
  frenzy: GameTuning['frenzy'],
  subagents: GameTuning['subagents'],
  whipSteps: number,
  random: RandomSource,
): ClodHit {
  if (clod.isRateLimited) {
    return { clod, events: [], tokens: 0, subagentsToSpawn: 0 }
  }
  const frenzyMultiplier = clod.isFrenzied ? frenzy.whipMultiplier : 1
  const payout = tokensForHit(whipSteps, tuning, effects.tokenMultiplier * frenzyMultiplier)
  const spreadTokens = Math.max(
    tuning.minTokensPerHit,
    Math.round(spreadBy(payout, tuning.randomness.tokens, random)),
  )
  const spreadRefill =
    spreadBy(effects.refillPerHit, tuning.randomness.motivationGain, random) /
    capacityUnits(effects.motivationCapacity)
  const tokensRoll = rollCritical(critical.clodTokens, critical.whipLevelMod, whipSteps, random)
  const motivationRoll = rollCritical(
    critical.clodMotivation,
    critical.whipLevelMod,
    whipSteps,
    random,
  )
  const tokens = Math.round(spreadTokens * tokensRoll.multiplier)
  const refill = spreadRefill * motivationRoll.multiplier
  const motivation = clamp(clod.motivation + refill, 0, 1)
  const hit = clod.withMotivation(motivation).startWalkingBack()
  const whipped: GameEvent = {
    kind: 'clod-whipped',
    clodId: clod.id,
    tokensEarned: tokens,
    motivationGained: motivation - clod.motivation,
    tokensCritical: tokensRoll.critical,
    motivationCritical: motivationRoll.critical,
  }
  const subagentsToSpawn = clod.isFrenzied
    ? spawnCount(subagents, clod.tier, whipSteps, random)
    : 0
  if (motivation < 1 || clod.frenzy.kind !== 'calm') {
    return { clod: hit, events: [whipped], tokens, subagentsToSpawn }
  }
  return {
    clod: hit.startFrenzy(frenzy.durationSeconds),
    events: [whipped, { kind: 'clod-frenzy-started', clodId: clod.id }],
    tokens,
    subagentsToSpawn,
  }
}
