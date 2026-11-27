import type { Clod, GameEvent, GameState, RandomSource, Subagent } from '../core'
import { rollCritical } from './critical'
import { globalMultiplier } from './income-multiplier'
import { spawnSubagent } from './subagent-spawn'
import type { SpawnResult } from './subagent-spawn'
import type { GameTuning } from './tuning'

/**
 * One whip hit on a subagent of the Clod `owner`. It pays the model's `hitTokens`, times the
 * frenzy whip multiplier while the owner is frenzied, times the whip multiplier (see
 * `globalMultiplier`), times the owner's tier bonus multiplier, times the critical multiplier
 * (rolled like a Clod's tokens, scaled by the whip level `whipSteps`). The payout is a whole
 * number of tokens, at least 1. The subagent itself is unchanged.
 *
 * With recursive spawning on, a hit while the owner is frenzied also spawns another subagent for
 * that owner with `subagents.recursiveSpawnChance`, where this one is. Criticals do not affect
 * spawning, only the payout.
 */
export function hitSubagent(
  state: GameState,
  subagent: Subagent,
  owner: Clod,
  tuning: GameTuning,
  whipSteps: number,
  random: RandomSource,
): SpawnResult {
  const { critical, frenzy, subagents } = tuning
  const roll = rollCritical(critical.clodTokens, critical.whipLevelMod, whipSteps, random)
  // A critical multiplier can be fractional, so the payout is rounded to a whole token.
  const tokensEarned = Math.max(
    1,
    Math.round(
      subagents.models[subagent.model].hitTokens *
        (owner.isFrenzied ? frenzy.whipMultiplier : 1) *
        globalMultiplier(state, tuning.income) *
        tuning.tiers[owner.tier].bonusMultiplier *
        roll.multiplier,
    ),
  )
  const paid = state.earn(tokensEarned)
  const whipped: GameEvent = {
    kind: 'subagent-whipped',
    subagentId: subagent.id,
    ownerId: owner.id,
    tokensEarned,
    critical: roll.critical,
  }
  const spawns =
    state.recursiveSubagents && owner.isFrenzied && random() < subagents.recursiveSpawnChance
  if (!spawns) {
    return { state: paid, events: [whipped], spawnedIds: [] }
  }
  const spawn = spawnSubagent(paid, owner, subagent.position, tuning, random)
  return { ...spawn, events: [whipped, ...spawn.events] }
}
