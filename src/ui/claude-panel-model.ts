import { TIER_ORDER } from '../core'
import type { Clod, ClodId, Enemy, GameState } from '../core'

/** What a Claude's face shows: its activity, plus `being-attacked` and `frenzy`. */
export type ClaudeFace =
  | 'working'
  | 'being-attacked'
  | 'fleeing'
  | 'returning'
  | 'rate-limited'
  | 'frenzy'

export type ClaudeSlot =
  | { readonly kind: 'empty' }
  | {
      readonly kind: 'claude'
      readonly id: ClodId
      readonly face: ClaudeFace
      /** The subscription tier as a number, from 1 to `CLAUDE_LEVELS`. */
      readonly level: number
      /** Also true while another face wins over the frenzy one. */
      readonly frenzied: boolean
    }

/** Slots always shown: one per desk of the fully upgraded office. */
export const CLAUDE_SLOTS = 6

/** The highest level: one per subscription tier. */
export const CLAUDE_LEVELS = TIER_ORDER.length

function isSpammed(clod: Clod, enemies: readonly Enemy[]): boolean {
  return enemies.some(
    (enemy) => enemy.activity.kind === 'spamming' && enemy.activity.clodId === clod.id,
  )
}

/** Fleeing and walking back win over an attack, an attack over frenzy, and frenzy over the rest. */
function claudeFace(clod: Clod, enemies: readonly Enemy[]): ClaudeFace {
  switch (clod.activity.kind) {
    case 'fleeing':
    case 'returning':
      return clod.activity.kind
    case 'working':
    case 'rate-limited':
      if (isSpammed(clod, enemies)) return 'being-attacked'
      return clod.isFrenzied ? 'frenzy' : clod.activity.kind
  }
}

function claudeSlot(clod: Clod, enemies: readonly Enemy[]): ClaudeSlot {
  return {
    kind: 'claude',
    id: clod.id,
    face: claudeFace(clod, enemies),
    level: TIER_ORDER.indexOf(clod.tier) + 1,
    frenzied: clod.isFrenzied,
  }
}

/**
 * The Claude row: the Clods in the order they were bought, then the empty slots. Subagents
 * take no slot.
 */
export function deriveClaudePanel(state: GameState): readonly ClaudeSlot[] {
  const taken = state.clods.map((clod) => claudeSlot(clod, state.enemies))
  const free = Math.max(0, CLAUDE_SLOTS - taken.length)
  return [...taken, ...Array.from({ length: free }, (): ClaudeSlot => ({ kind: 'empty' }))]
}
