import { DmcaAgent, Troll } from '../core'
import type { Clod, Enemy, ModelKind, SubscriptionTier, TrollVariant } from '../core'

const CLOD_PREFIX = 'clod-'

/** "clod-3" becomes "Clod #3". Ids that do not match are shown as they are. */
export function clodName(id: string): string {
  return id.startsWith(CLOD_PREFIX) ? `Clod #${id.slice(CLOD_PREFIX.length)}` : id
}

const TIER_NAMES: Readonly<Record<SubscriptionTier, string>> = {
  free: 'Free',
  pro: 'Pro',
  max: 'Max',
  ultra: 'Ultra',
  mythical: 'Mythical',
  agi: 'AGI',
}

export function tierName(tier: SubscriptionTier): string {
  return TIER_NAMES[tier]
}

const MODEL_NAMES: Readonly<Record<ModelKind, string>> = {
  haiku: 'Haiku',
  sonnet: 'Sonnet',
  opus: 'Opus',
  fable: 'Fable',
}

export function modelName(model: ModelKind): string {
  return MODEL_NAMES[model]
}

/** The one-letter label of a model: "H", "S", "O" or "F". */
export function modelLetter(model: ModelKind): string {
  return MODEL_NAMES[model].charAt(0)
}

export function activityName(activity: Clod['activity']): string {
  switch (activity.kind) {
    case 'working':
      return 'working'
    case 'fleeing':
      return 'fleeing'
    case 'returning':
      return 'returning'
    case 'rate-limited':
      return 'rate-limited'
  }
}

const TROLL_NAMES: Readonly<Record<TrollVariant, string>> = {
  'eta-guy': 'ETA?? guy',
  'old-gpu-guy': 'Old GPU guy',
  'fake-download-guy': 'Fake download guy',
}

const HUGE_TROLL_NAME = 'Huge troll'

/** A troll's name: its variant's, or "Huge troll" for level 4 whatever the variant. */
export function trollName(troll: Troll): string {
  return troll.level === 4 ? HUGE_TROLL_NAME : TROLL_NAMES[troll.variant]
}

export const DMCA_AGENT_NAME = 'DMCA agent'

/** The name of any enemy. A kind without a name yet is shown as "Enemy". */
export function enemyName(enemy: Enemy): string {
  if (enemy instanceof Troll) return trollName(enemy)
  if (enemy instanceof DmcaAgent) return DMCA_AGENT_NAME
  return 'Enemy'
}
