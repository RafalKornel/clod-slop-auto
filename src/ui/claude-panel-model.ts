import type { Clod, ClodId, Enemy, GameState } from '../core'
import { TIER_LABELS } from './prompt-model'

/** A Clod's activity, plus `being-attacked`, derived from the enemies. */
export type ClaudeStatus = 'working' | 'being-attacked' | 'fleeing' | 'returning' | 'rate-limited'

export type ClaudeRow = {
  readonly id: ClodId
  readonly status: ClaudeStatus
  readonly statusLabel: string
  readonly tierLabel: string
  /** Extra marker, shown beside the status. */
  readonly frenzied: boolean
}

export type ClaudePanelView = {
  readonly countLabel: string
  /** One row per Clod, in the order they were bought. */
  readonly rows: readonly ClaudeRow[]
}

const STATUS_LABELS: Readonly<Record<ClaudeStatus, string>> = {
  working: 'Working',
  'being-attacked': 'Being attacked',
  fleeing: 'Fleeing',
  returning: 'Returning',
  'rate-limited': 'Rate limited',
}

function isSpammed(clod: Clod, enemies: readonly Enemy[]): boolean {
  return enemies.some(
    (enemy) => enemy.activity.kind === 'spamming' && enemy.activity.clodId === clod.id,
  )
}

/** Fleeing and walking back win over an attack. An attack wins over the rest. */
function claudeStatus(clod: Clod, enemies: readonly Enemy[]): ClaudeStatus {
  switch (clod.activity.kind) {
    case 'fleeing':
    case 'returning':
      return clod.activity.kind
    case 'working':
    case 'rate-limited':
      return isSpammed(clod, enemies) ? 'being-attacked' : clod.activity.kind
  }
}

function claudeRow(clod: Clod, enemies: readonly Enemy[]): ClaudeRow {
  const status = claudeStatus(clod, enemies)
  return {
    id: clod.id,
    status,
    statusLabel: STATUS_LABELS[status],
    tierLabel: TIER_LABELS[clod.tier],
    frenzied: clod.isFrenzied,
  }
}

/** The Claude panel: how many Clods there are, and what each one is doing. Subagents are not counted. */
export function deriveClaudePanel(state: GameState): ClaudePanelView {
  const count = state.clods.length
  return {
    countLabel: `${count} ${count === 1 ? 'Claude' : 'Claudes'}`,
    rows: state.clods.map((clod) => claudeRow(clod, state.enemies)),
  }
}
