import { distance } from '../core'
import type {
  Clod,
  Enemy,
  EnemyId,
  GameEvent,
  GameState,
  StepResult,
} from '../core'
import type { Rule } from './step-result'
import type { GameTuning } from './tuning'

/**
 * A Clod that is distracted by an enemy no longer in the office goes back to work
 * (or flees at zero).
 */
function releaseOrphans(state: GameState): GameState {
  const alive = new Set<EnemyId>(state.enemies.map((enemy) => enemy.id))
  let changed = false
  const clods = state.clods.map((clod): Clod => {
    if (clod.activity.kind !== 'distracted' || alive.has(clod.activity.enemyId)) {
      return clod
    }
    changed = true
    if (clod.motivation > 0) return clod.backToWork()
    const seat = state.office.seatOf(clod)
    return seat === null ? clod : clod.startFleeing(seat)
  })
  return changed ? state.withClods(clods) : state
}

/** Removes an enemy, emits `enemy-removed` and frees the Clod it was spamming. */
export function removeEnemy(state: GameState, enemyId: EnemyId): StepResult {
  const enemy = state.enemyById(enemyId)
  if (enemy === null) return { state, events: [] }
  return {
    state: releaseOrphans(state.withoutEnemy(enemyId)),
    events: [{ kind: 'enemy-removed', enemyId, enemyKind: enemy.kind }],
  }
}

/**
 * Deals `damage` to an enemy and emits `enemy-hit`. At 0 health or below the
 * enemy is removed, `enemy-defeated` follows and its Clod is freed.
 */
export function damageEnemy(state: GameState, enemyId: EnemyId, damage: number): StepResult {
  const enemy = state.enemyById(enemyId)
  if (enemy === null) return { state, events: [] }
  const hit: GameEvent = { kind: 'enemy-hit', enemyId, enemyKind: enemy.kind, damage }
  const hurt = enemy.damaged(damage)
  if (hurt.isDefeated) {
    return {
      state: releaseOrphans(state.withoutEnemy(enemyId)),
      events: [hit, { kind: 'enemy-defeated', enemyId, enemyKind: enemy.kind }],
    }
  }
  return {
    state: state.withEnemy(hurt),
    events: [hit],
  }
}

/**
 * Every enemy follows its Clod. An enemy walks to the engage point beside the
 * Clod's current position, and starts spamming on arrival, unless the Clod is
 * fleeing or walking back: then it keeps chasing and does not spam. An enemy
 * whose Clod is gone is removed.
 */
function runPursuit(state: GameState, tuning: GameTuning): StepResult {
  const events: GameEvent[] = []
  const enemies: Enemy[] = []
  for (const enemy of state.enemies) {
    const clod = state.clodById(enemy.clodId)
    const at = clod === null ? null : state.office.positionOf(clod)
    if (clod === null || at === null) {
      events.push({ kind: 'enemy-removed', enemyId: enemy.id, enemyKind: enemy.kind })
      continue
    }
    const body = tuning.enemies[enemy.kind]
    const catchable = !clod.isOffSeat
    if (enemy.activity.kind === 'spamming' && catchable) {
      enemies.push(enemy)
      continue
    }
    const target = enemy.engagePoint(at, body.spamDistance)
    if (catchable && distance(enemy.position, target) <= body.arrivalDistance) {
      enemies.push(enemy.startSpamming(clod.id))
      events.push({ kind: 'enemy-arrived', enemyId: enemy.id, enemyKind: enemy.kind })
      continue
    }
    enemies.push(enemy.walkTo(target, clod.id))
  }
  return { state: state.withEnemies(enemies), events }
}

/** Distracts the Clod of each spamming enemy that is at work. */
function distractVictims(state: GameState): GameState {
  const clods = state.clods.map((clod): Clod => {
    if (!clod.isWorking) return clod
    const enemy = state.enemies.find(
      (candidate) => candidate.activity.kind === 'spamming' && candidate.clodId === clod.id,
    )
    if (enemy === undefined) return clod
    return clod.distractedBy(enemy.id)
  })
  return releaseOrphans(state.withClods(clods))
}

/**
 * The generic enemy rule: every enemy follows and spams its Clod, distracting it,
 * and the state stays consistent. It works for any `Enemy` kind; the kind's
 * body values come from `tuning.enemies`.
 */
export function createEnemyRule(tuning: GameTuning): Rule {
  return (state) => {
    const pursued = runPursuit(state, tuning)
    return {
      state: distractVictims(pursued.state),
      events: pursued.events,
    }
  }
}
