import { distance } from '../core'
import type {
  Clod,
  ClodId,
  Enemy,
  EnemyId,
  GameEvent,
  GameState,
  RandomSource,
  StepResult,
} from '../core'
import { capacityUnits } from './capacity'
import { NO_MOD, rollCritical } from './critical'
import { enemyTuning } from './enemy-tuning'
import { engageSpot } from './engage-spot'
import { spreadBy } from './randomness'
import type { Rule } from './step-result'
import type { EnemyTuning, GameTuning } from './tuning'

/** Removes an enemy and emits `enemy-removed`. Its Clod is not changed. */
export function removeEnemy(state: GameState, enemyId: EnemyId): StepResult {
  const enemy = state.enemyById(enemyId)
  if (enemy === null) return { state, events: [] }
  return {
    state: state.withoutEnemy(enemyId),
    events: [{ kind: 'enemy-removed', enemyId, enemyKind: enemy.kind }],
  }
}

/**
 * Deals `damage` to an enemy and emits `enemy-hit` (with `critical`, whether the whip
 * rolled a critical hit). At 0 health or below the enemy is removed, the player earns
 * `defeatTokens`, and `enemy-defeated` follows.
 */
export function damageEnemy(
  state: GameState,
  enemyId: EnemyId,
  damage: number,
  critical: boolean,
  defeatTokens: number,
): StepResult {
  const enemy = state.enemyById(enemyId)
  if (enemy === null) return { state, events: [] }
  const hit: GameEvent = { kind: 'enemy-hit', enemyId, enemyKind: enemy.kind, damage, critical }
  const hurt = enemy.damaged(damage)
  if (hurt.isDefeated) {
    return {
      state: state.withoutEnemy(enemyId).earn(defeatTokens),
      events: [
        hit,
        { kind: 'enemy-defeated', enemyId, enemyKind: enemy.kind, tokensEarned: defeatTokens },
      ],
    }
  }
  return {
    state: state.withEnemy(hurt),
    events: [hit],
  }
}

/**
 * The Clod an enemy goes for when it has none it can keep: the nearest Clod that
 * is not fleeing and not claimed by another enemy (`others`). Null if there is none.
 */
function nearestFreeClod(enemy: Enemy, others: readonly Enemy[], state: GameState): Clod | null {
  const claimed = new Set<ClodId>()
  for (const other of others) {
    if (other.clodId !== null) claimed.add(other.clodId)
  }
  let best: Clod | null = null
  let bestDistance = Infinity
  for (const clod of state.clods) {
    if (clod.activity.kind === 'fleeing' || claimed.has(clod.id)) continue
    const at = state.office.positionOf(clod)
    if (at === null) continue
    const gap = distance(enemy.position, at)
    if (gap < bestDistance) {
      best = clod
      bestDistance = gap
    }
  }
  return best
}

/**
 * One enemy's pursuit for this step, or null if it is removed. It keeps its Clod
 * unless that Clod flees: then it stops following it and takes the nearest free
 * Clod instead. With no free Clod it roams. It walks to a spot beside the Clod on the Clod's side
 * of any wall (`engageSpot`). Walking to a Clod that is not fleeing
 * or walking back ends in spamming on arrival (its first hit is due at once). A Clod that is walking back is
 * chased but not spammed. A Clod that is gone removes the enemy.
 */
function pursue(
  enemy: Enemy,
  others: readonly Enemy[],
  state: GameState,
  body: EnemyTuning,
  events: GameEvent[],
): Enemy | null {
  const kept = enemy.clodId === null ? null : state.clodById(enemy.clodId)
  if (enemy.clodId !== null && kept === null) {
    events.push({ kind: 'enemy-removed', enemyId: enemy.id, enemyKind: enemy.kind })
    return null
  }
  // A pushed enemy is sliding away from a whip hit; it resumes pursuit once the push ends.
  if (enemy.push.kind === 'pushed') return enemy
  const clod =
    kept !== null && kept.activity.kind !== 'fleeing' ? kept : nearestFreeClod(enemy, others, state)
  if (clod === null) return enemy.activity.kind === 'roaming' ? enemy : enemy.startRoaming()
  const at = state.office.positionOf(clod)
  if (at === null) {
    events.push({ kind: 'enemy-removed', enemyId: enemy.id, enemyKind: enemy.kind })
    return null
  }
  const catchable = !clod.isOffSeat
  if (enemy.activity.kind === 'spamming' && enemy.clodId === clod.id && catchable) return enemy
  const spot = engageSpot(enemy, at, body.spamDistance, state.office)
  if (catchable && distance(enemy.position, spot) <= body.arrivalDistance) {
    events.push({ kind: 'enemy-arrived', enemyId: enemy.id, enemyKind: enemy.kind })
    return enemy.startSpamming(clod.id)
  }
  return enemy.walkTo(spot, clod.id)
}

/**
 * Every enemy that follows Clods pursues its own (see `pursue`), one after another, so two never
 * take the same free Clod. DMCA agents go for the TV instead (see `dmca-arrival.ts`) and are kept
 * as they are.
 */
function runPursuit(state: GameState, tuning: GameTuning): StepResult {
  const events: GameEvent[] = []
  const enemies: Enemy[] = []
  state.enemies.forEach((enemy, index) => {
    const others = [...enemies, ...state.enemies.slice(index + 1)]
    const next =
      enemy.kind === 'dmca-agent'
        ? enemy
        : pursue(enemy, others, state, enemyTuning(tuning, enemy), events)
    if (next !== null) enemies.push(next)
  })
  return { state: state.withEnemies(enemies), events }
}

/**
 * Every spamming enemy hits its Clod when its hit timer runs out: the Clod loses
 * `hitMotivationLoss` (see `Enemy.hitClod`) and the timer starts again. A timer
 * still running only counts down. Each landed hit emits `clod-drained` and ends the
 * Clod's frenzy, if it is in one, starting its cooldown.
 */
function landHits(
  state: GameState,
  stepSeconds: number,
  tuning: GameTuning,
  random: RandomSource,
): StepResult {
  let next = state
  const events: GameEvent[] = []
  for (const enemy of state.enemies) {
    if (enemy.activity.kind !== 'spamming') continue
    const body = enemyTuning(tuning, enemy)
    const remaining = enemy.activity.secondsUntilHit - stepSeconds
    if (remaining > 0) {
      next = next.withEnemy(enemy.withSecondsUntilHit(remaining))
      continue
    }
    const clod = next.clodById(enemy.activity.clodId)
    if (clod === null) continue
    const capacity = capacityUnits(tuning.tiers[clod.tier].motivationCapacity)
    const loss = spreadBy(body.hitMotivationLoss, body.randomness.motivationLoss, random) / capacity
    const roll = rollCritical(tuning.critical.trollDrain, NO_MOD, 0, random)
    const drained = enemy.hitClod(clod, loss * roll.multiplier)
    events.push({
      kind: 'clod-drained',
      clodId: clod.id,
      enemyId: enemy.id,
      enemyKind: enemy.kind,
      motivationLost: clod.motivation - drained.motivation,
      critical: roll.critical,
    })
    next = next
      .withClod(drained.endFrenzy(tuning.frenzy.cooldownSeconds))
      .withEnemy(enemy.withSecondsUntilHit(body.hitIntervalSeconds))
  }
  return { state: next, events }
}

/**
 * The generic enemy rule: every enemy follows its Clod (see `pursue`), and each
 * spamming enemy hits it on a timer (see `landHits`). It works for any `Enemy` kind
 * that follows Clods (not the DMCA agent); the kind's body values come from `tuning.enemies`.
 */
export function createEnemyRule(tuning: GameTuning): Rule {
  return (state, input) => {
    const pursued = runPursuit(state, tuning)
    const hits = landHits(pursued.state, input.stepSeconds, tuning, input.random)
    return {
      state: hits.state,
      events: [...pursued.events, ...hits.events],
    }
  }
}
