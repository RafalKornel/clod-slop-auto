import { DmcaAgent, Troll } from '../core'
import type { Enemy, ModelKind, TrollVariant } from '../core'

const CLOD_PREFIX = 'clod-'

/** "clod-3" becomes "Clod #3". Ids that do not match are shown as they are. */
export function clodName(id: string): string {
  return id.startsWith(CLOD_PREFIX) ? `Clod #${id.slice(CLOD_PREFIX.length)}` : id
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
