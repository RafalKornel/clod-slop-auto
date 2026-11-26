import { Troll } from '../core'
import type { Clod, Enemy, SubscriptionTier, TrollVariant } from '../core'

const CLOD_PREFIX = 'clod-'

/** "clod-3" becomes "Clod #3". Ids that do not match are shown as they are. */
export function clodName(id: string): string {
  return id.startsWith(CLOD_PREFIX) ? `Clod #${id.slice(CLOD_PREFIX.length)}` : id
}

const TIER_NAMES: Readonly<Record<SubscriptionTier, string>> = {
  free: 'Free',
  plus: 'Plus',
  pro: 'Pro',
  ultra: 'Ultra',
}

export function tierName(tier: SubscriptionTier): string {
  return TIER_NAMES[tier]
}

export function activityName(activity: Clod['activity']): string {
  switch (activity.kind) {
    case 'working':
      return 'working'
    case 'fleeing':
      return 'fleeing'
    case 'returning':
      return 'returning'
    case 'distracted':
      return 'distracted'
    case 'rate-limited':
      return 'rate-limited'
  }
}

const TROLL_NAMES: Readonly<Record<TrollVariant, string>> = {
  'eta-guy': 'ETA?? guy',
  'old-gpu-guy': 'Old GPU guy',
  'fake-download-guy': 'Fake download guy',
}

export function trollName(variant: TrollVariant): string {
  return TROLL_NAMES[variant]
}

/** The name of any enemy. A kind without a name yet is shown as "Enemy". */
export function enemyName(enemy: Enemy): string {
  if (enemy instanceof Troll) return trollName(enemy.variant)
  return 'Enemy'
}
