import { TIER_ORDER, distance } from '../core'
import type { Clod, ClodId, Enemy, GameState } from '../core'
import type { ClaudeTone } from './claude-fill'
import { hurtStrength } from './claude-hurt'
import type { HitInterval } from './claude-hurt'

/** What a Claude's face shows: its activity, plus `being-attacked` and `frenzy`. */
export type ClaudeFace =
  | 'working'
  | 'being-attacked'
  | 'fleeing'
  | 'returning'
  | 'rate-limited'
  | 'frenzy'

export type ClaudeSlot =
  /** `hasDesk`: the office has a desk waiting for this Clod. */
  | { readonly kind: 'empty'; readonly hasDesk: boolean }
  | {
      readonly kind: 'claude'
      readonly id: ClodId
      readonly face: ClaudeFace
      /** The subscription tier as a number, from 1 to `CLAUDE_LEVELS`. */
      readonly level: number
      /** From 0 (none) to 1 (full). */
      readonly motivation: number
      /** `frenzy` also while another face wins over the frenzy one. */
      readonly tone: ClaudeTone
      /** The Claude closest to the player among those within reach. */
      readonly nearest: boolean
      /** Opacity of the red over the icon, from 0 (not attacked) to 1. */
      readonly hurt: number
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

/** Running wins over frenzy. */
function claudeTone(clod: Clod): ClaudeTone {
  if (clod.activity.kind === 'fleeing') return 'running'
  return clod.isFrenzied ? 'frenzy' : 'regular'
}

/**
 * The Clod closest to the player, no further than `reach` (inclusive), or null. Equal distances
 * go to the earlier one.
 */
function nearestClodId(state: GameState, reach: number): ClodId | null {
  let nearest: ClodId | null = null
  let nearestDistance = Infinity
  for (const clod of state.clods) {
    const position = state.office.positionOf(clod)
    if (position === null) continue
    const away = distance(state.player.position, position)
    if (away <= reach && away < nearestDistance) {
      nearest = clod.id
      nearestDistance = away
    }
  }
  return nearest
}

function claudeSlot(
  clod: Clod,
  enemies: readonly Enemy[],
  nearest: ClodId | null,
  hitInterval: HitInterval,
): ClaudeSlot {
  return {
    kind: 'claude',
    id: clod.id,
    face: claudeFace(clod, enemies),
    level: TIER_ORDER.indexOf(clod.tier) + 1,
    motivation: clod.motivation,
    tone: claudeTone(clod),
    nearest: clod.id === nearest,
    hurt: hurtStrength(clod.id, enemies, hitInterval),
  }
}

/**
 * The Claude row: the Clods in the order they were bought, then the empty slots, those with a
 * desk first. Subagents take no slot.
 */
export function deriveClaudePanel(
  state: GameState,
  reach: number,
  hitInterval: HitInterval,
): readonly ClaudeSlot[] {
  const nearest = nearestClodId(state, reach)
  const taken = state.clods.map((clod) => claudeSlot(clod, state.enemies, nearest, hitInterval))
  const free = Math.max(0, CLAUDE_SLOTS - taken.length)
  const emptyDesks = state.office.desks.length - taken.length
  const empty = Array.from(
    { length: free },
    (_, index): ClaudeSlot => ({ kind: 'empty', hasDesk: index < emptyDesks }),
  )
  return [...taken, ...empty]
}
