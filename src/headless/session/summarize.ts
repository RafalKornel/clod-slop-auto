import type { Notice } from './notices'

const MAX_LINES = 20

function line(notice: Notice): string {
  switch (notice.kind) {
    case 'clod-status':
      return `${notice.clodId} went from ${notice.from} to ${notice.to}`
    case 'enemy-appeared':
      return `${notice.enemyKind} ${notice.enemyId} appeared`
    case 'enemy-arrived':
      return `${notice.enemyId} reached its Clod`
    case 'clod-drained':
      return `${notice.enemyId} hit ${notice.clodId}`
    case 'enemy-defeated':
      return `you defeated ${notice.enemyId} (+${notice.tokensEarned} tokens)`
    case 'enemy-removed':
      return `${notice.enemyId} left`
    case 'clod-frenzy-started':
      return `${notice.clodId} went into frenzy`
    case 'clod-purchased':
      return `bought ${notice.clodId}`
    case 'desk-purchased':
      return `bought ${notice.deskId}`
    case 'clod-upgraded':
      return `upgraded ${notice.clodId} to ${notice.tier}`
    case 'office-upgraded':
      return `office is now level ${notice.level}`
    case 'whip-upgraded':
      return `whip is now level ${notice.level}`
    case 'purchase-rejected':
      return `purchase rejected: ${notice.reason}`
    case 'milestone-reached':
      return `milestone reached: ${notice.milestoneId}`
    case 'stage-completed':
      return `stage completed: ${notice.stage}`
    case 'stage-started':
      return `stage started: ${notice.stage}`
    default:
      return notice.kind
  }
}

/** The notices as short lines for a player, repeats counted, the latest kept when there are many. */
export function summarize(notices: readonly Notice[]): readonly string[] {
  const counts = new Map<string, number>()
  for (const notice of notices) {
    const text = line(notice)
    counts.set(text, (counts.get(text) ?? 0) + 1)
  }
  const lines = [...counts].map(([text, count]) => (count > 1 ? `${text} (x${count})` : text))
  if (lines.length <= MAX_LINES) return lines
  return [`... ${lines.length - MAX_LINES} earlier lines left out`, ...lines.slice(-MAX_LINES)]
}
