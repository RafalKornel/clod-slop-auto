import { MODEL_ORDER, Subagent, clamp } from '../core'
import type {
  Clod,
  GameState,
  ModelKind,
  RandomSource,
  StepResult,
  SubagentId,
  SubscriptionTier,
  Vec2,
} from '../core'
import type { GameTuning } from './tuning'

/** A step result that also names the subagents it spawned, so a swing can record them as hit. */
export type SpawnResult = StepResult & { readonly spawnedIds: readonly SubagentId[] }

/**
 * How many subagents one whip hit on a frenzied Clod of `tier` asks for, at whip level
 * `whipSteps`. Draws `random()` exactly once, for the fraction of the average.
 */
export function spawnCount(
  subagents: GameTuning['subagents'],
  tier: SubscriptionTier,
  whipSteps: number,
  random: RandomSource,
): number {
  const byLevel = subagents.spawnsPerHitByWhipLevel
  // The level is clamped into the list, so the fallback only satisfies the type checker.
  const base = byLevel[clamp(whipSteps, 0, byLevel.length - 1)] ?? byLevel[0]
  const average = base * subagents.tierSpawnMultiplier[tier]
  const whole = Math.floor(average)
  return whole + (random() < average - whole ? 1 : 0)
}

/**
 * The models `owner` can spawn now, one entry per slot: its tier's number of each model, less
 * those alive while the limit is on. A model with more entries is picked more often.
 */
function openSlots(state: GameState, owner: Clod, tuning: GameTuning): readonly ModelKind[] {
  const { limitAlive, maxPerTier } = tuning.subagents
  const maximum = maxPerTier[owner.tier]
  const alive = limitAlive ? state.subagentsOf(owner.id) : []
  return MODEL_ORDER.flatMap((model) => {
    const taken = alive.filter((subagent) => subagent.model === model).length
    return Array.from({ length: Math.max(0, maximum[model] - taken) }, () => model)
  })
}

/**
 * Spawns one subagent for the Clod `owner` at `origin`. Every open slot is equally likely, so a
 * model with more slots is picked more often. Draws `random()` exactly once, or not at all when
 * there is no open slot (nothing spawns then).
 */
export function spawnSubagent(
  state: GameState,
  owner: Clod,
  origin: Vec2,
  tuning: GameTuning,
  random: RandomSource,
): SpawnResult {
  const slots = openSlots(state, owner, tuning)
  if (slots.length === 0) return { state, events: [], spawnedIds: [] }
  // The index is capped into the list, so a draw of 1 picks the last slot.
  const model = slots[Math.min(slots.length - 1, Math.floor(random() * slots.length))]
  if (model === undefined) return { state, events: [], spawnedIds: [] }
  const id: SubagentId = `subagent-${state.nextEntityNumber}`
  const subagent = new Subagent({
    id,
    ownerId: owner.id,
    model,
    position: origin,
    target: origin,
    remainingSeconds: tuning.subagents.models[model].lifetimeSeconds,
  })
  return {
    state: state.addSubagent(subagent),
    events: [{ kind: 'subagent-spawned', subagentId: id, ownerId: owner.id, model }],
    spawnedIds: [id],
  }
}
