import { DmcaAgent } from '../core'
import type { Enemy, ModelKind } from '../core'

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

export const DMCA_AGENT_NAME = 'DMCA agent'

/** The name of any enemy. A kind without a name yet is shown as "Enemy". */
export function enemyName(enemy: Enemy): string {
  if (enemy instanceof DmcaAgent) return DMCA_AGENT_NAME
  return 'Enemy'
}
