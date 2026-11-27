import type { Clod, ClodId, Enemy, EnemyId, GameEvent } from '../../core'
import type { StepRecord } from './session'

/** An important change worth pushing to a player, as it happens. */
export type Notice =
  | GameEvent
  | {
      readonly kind: 'clod-status'
      readonly clodId: ClodId
      readonly from: Clod['activity']['kind']
      readonly to: Clod['activity']['kind']
    }
  | { readonly kind: 'enemy-appeared'; readonly enemyId: EnemyId; readonly enemyKind: Enemy['kind'] }

/** Whether an event is an important change. Per-hit ticks, income ticks and progress are routine. */
function isImportant(event: GameEvent): boolean {
  switch (event.kind) {
    case 'clod-frenzy-started':
    case 'clod-purchased':
    case 'desk-purchased':
    case 'clod-upgraded':
    case 'office-upgraded':
    case 'whip-upgraded':
    case 'purchase-rejected':
    case 'enemy-arrived':
    case 'clod-drained':
    case 'enemy-defeated':
    case 'enemy-removed':
    case 'milestone-reached':
    case 'stage-completed':
    case 'stage-started':
      return true
    case 'whip-cracked':
    case 'whip-snapped':
    case 'whip-charged':
    case 'whip-spun':
    case 'clod-whipped':
    case 'clod-progressed':
    case 'office-progressed':
    case 'subagent-spawned':
    case 'subagent-whipped':
    case 'clod-income':
    case 'enemy-hit':
    case 'player-repelled':
    case 'progress-stolen':
    // Both are reported as `clod-status`, from the state.
    case 'clod-started-fleeing':
    case 'clod-rate-limited':
      return false
  }
}

/** The important changes of one step: state changes first, then the important events. */
export function noticesOf(record: StepRecord): readonly Notice[] {
  const { previous, current } = record
  const notices: Notice[] = []
  if (previous.clods !== current.clods) {
    for (const clod of current.clods) {
      const before = previous.clodById(clod.id)
      if (before !== null && before.activity.kind !== clod.activity.kind) {
        notices.push({
          kind: 'clod-status',
          clodId: clod.id,
          from: before.activity.kind,
          to: clod.activity.kind,
        })
      }
    }
  }
  if (previous.enemies !== current.enemies) {
    for (const enemy of current.enemies) {
      if (previous.enemyById(enemy.id) === null) {
        notices.push({ kind: 'enemy-appeared', enemyId: enemy.id, enemyKind: enemy.kind })
      }
    }
  }
  notices.push(...record.events.filter(isImportant))
  return notices
}
