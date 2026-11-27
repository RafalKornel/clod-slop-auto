import type { Clod, GameEvent, GameState, RandomSource, Subagent } from '../core'
import { rollCritical } from './critical'
import { spawnSubagent } from './subagent-spawn'
import type { SpawnResult } from './subagent-spawn'
import { splitTokenIncome } from './token-income'
import type { GameTuning } from './tuning'

/**
 * One whip hit on a subagent of the Clod `owner`. It pays the model's `hitTokens`, times the
 * frenzy whip multiplier while the owner is frenzied, times the critical multiplier (rolled like
 * a Clod's tokens, scaled by the whip level `whipSteps`). Fractions are kept in the state's token
 * remainder until they complete a whole token. The subagent itself is unchanged.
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
  const tokensEarned =
    subagents.models[subagent.model].hitTokens *
    (owner.isFrenzied ? frenzy.whipMultiplier : 1) *
    roll.multiplier
  const { whole, remainder } = splitTokenIncome(state.tokenRemainder, tokensEarned)
  const paid = state.earn(whole).withTokenRemainder(remainder)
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
