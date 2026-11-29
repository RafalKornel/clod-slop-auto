import type {
  Clod,
  GameEvent,
  GameState,
  HitBoxSize,
  RandomSource,
  Vec2,
  WhipTargetId,
} from '../core'
import { hitClod } from './clod-hit'
import { rollCritical, whipLevelSteps } from './critical'
import { damageEnemy } from './enemies'
import { enemyTuning } from './enemy-tuning'
import { pushEnemy } from './enemy-push'
import { spreadBy } from './randomness'
import { defeatMultiplier, globalMultiplier } from './income-multiplier'
import { hitSubagent } from './subagent-hit'
import { besideClod } from './subagent-position'
import { spawnSubagent } from './subagent-spawn'
import type { GameTuning } from './tuning'
import type { WhipStats } from './whip-stats'

/** How hard a whip move hits, against a plain lash (1 and 1). */
export type HitPower = {
  /** Multiplier on the damage each hit does to an enemy. */
  readonly damageMultiplier: number
  /** Multiplier on the motivation each hit refills on a Clod. */
  readonly refillMultiplier: number
}

export const LASH_POWER: HitPower = { damageMultiplier: 1, refillMultiplier: 1 }

/** Room a new subagent needs from walls: the same as its body in `physics`. */
const SUBAGENT_CLEARANCE = 6

/** Whether the whip reaches a hit box of `size` at `center` this step. */
export type Reach = (center: Vec2, size: HitBoxSize) => boolean

export type WhipHits = {
  readonly state: GameState
  readonly events: readonly GameEvent[]
  /** Everything hit this step, and subagents spawned by the hits (so the same move never hits them). */
  readonly hitIds: readonly WhipTargetId[]
}

/**
 * Hits every Clod, enemy and subagent that `reaches` says the whip reaches this step and that is
 * not in `skip`: Clods first, then enemies, then subagents, in state order. `stats` are the whip's
 * upgrade stats at its level; `power` scales the refill and damage of a charged move.
 */
export function hitWhipTargets(
  state: GameState,
  reaches: Reach,
  skip: readonly WhipTargetId[],
  stats: WhipStats,
  power: HitPower,
  fullTuning: GameTuning,
  random: RandomSource,
): WhipHits {
  const tuning = fullTuning.whip
  const whipSteps = whipLevelSteps(state.player.whipLevel, tuning.upgrade.maxLevel)
  const multiplier = globalMultiplier(state, fullTuning.income)
  const hitIds: WhipTargetId[] = []
  const spawners: { readonly owner: Clod; readonly origin: Vec2 }[] = []
  let current = state
  const events: GameEvent[] = []
  let tokens = 0
  const clods = state.clods.map((clod) => {
    if (skip.includes(clod.id)) return clod
    const at = state.office.positionOf(clod)
    if (at === null) return clod
    if (!reaches(at, tuning.clodHitBox)) return clod
    hitIds.push(clod.id)
    const tier = fullTuning.tiers[clod.tier]
    const refillPerHit = (tier.refillPerHit + stats.refillBonus) * power.refillMultiplier
    const effects = { ...tier, refillPerHit }
    const { critical, frenzy, subagents } = fullTuning
    const hit = hitClod(
      clod,
      tuning,
      effects,
      critical,
      frenzy,
      subagents,
      whipSteps,
      multiplier,
      random,
    )
    events.push(...hit.events)
    tokens += hit.tokens
    for (let spawn = 0; spawn < hit.subagentsToSpawn; spawn += 1) {
      spawners.push({
        owner: hit.clod,
        origin: besideClod(state.office, at, state.player.position, {
          offset: subagents.spawnSideOffset,
          reach: stats.range,
          radius: SUBAGENT_CLEARANCE,
        }),
      })
    }
    return hit.clod
  })
  current = current.withClods(clods).earn(tokens)
  for (const { owner, origin } of spawners) {
    const spawn = spawnSubagent(current, owner, origin, fullTuning, random)
    current = spawn.state
    events.push(...spawn.events)
    hitIds.push(...spawn.spawnedIds)
  }
  for (const enemy of state.enemies) {
    if (skip.includes(enemy.id)) continue
    const body = enemyTuning(fullTuning, enemy)
    if (!reaches(enemy.position, body.hitBox)) continue
    hitIds.push(enemy.id)
    const spread = body.randomness.damageTaken
    const base = stats.enemyDamage * power.damageMultiplier
    const scattered = Math.max(1, Math.round(spreadBy(base, spread, random)))
    const roll = rollCritical(fullTuning.critical.enemyDamage, fullTuning.critical.whipLevelMod, whipSteps, random)
    const damage = Math.round(scattered * roll.multiplier)
    const reward = body.defeatTokens * defeatMultiplier(state, fullTuning.income, fullTuning.tiers)
    const damaged = damageEnemy(current, enemy.id, damage, roll.critical, reward)
    current = damaged.state
    events.push(...damaged.events)
    const survivor = current.enemyById(enemy.id)
    if (survivor !== null) {
      current = current.withEnemy(pushEnemy(survivor, state.player.position, body, stats.pushScale))
    }
  }
  // The incoming state's list: subagents spawned during this step are not targets.
  for (const subagent of state.subagents) {
    if (skip.includes(subagent.id)) continue
    const { hitBox } = fullTuning.subagents.models[subagent.model]
    if (!reaches(subagent.position, hitBox)) continue
    const owner = current.clodById(subagent.ownerId)
    if (owner === null) continue
    hitIds.push(subagent.id)
    const hit = hitSubagent(current, subagent, owner, fullTuning, whipSteps, random)
    current = hit.state
    events.push(...hit.events)
    hitIds.push(...hit.spawnedIds)
  }
  return { state: current, events, hitIds }
}
