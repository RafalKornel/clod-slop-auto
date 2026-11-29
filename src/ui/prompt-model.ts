import {
  TIER_UNLOCK_STAGE,
  formatAmount,
  isTierUnlocked,
  nearestInteractable,
  nextTier,
  offerFor,
} from '../core'
import type {
  GameAction,
  GameState,
  Interactable,
  SubscriptionTier,
  WhipMove,
} from '../core'
import { finishCondition, startCondition } from './unlock-condition'

export const TIER_LABELS: Readonly<Record<SubscriptionTier, string>> = {
  free: 'Free',
  pro: 'Pro',
  max: 'Max',
  ultra: 'Ultra',
  mythical: 'Mythical',
  agi: 'AGI',
}

/** A clickable row: dispatches `action` and shows its label, price and optional detail. */
export type ActionRow = {
  readonly label: string
  /** The formatted price, shown on its own so the label stays the action's name. */
  readonly price: string
  /** What the action adds beyond its label, or '' when there is nothing to add. */
  readonly detail: string
  readonly action: GameAction
  /** False when the player lacks the tokens. Still clickable, so the game can reject it. */
  readonly affordable: boolean
}

export type OfficeRow =
  | { readonly kind: 'action'; readonly row: ActionRow }
  | {
      readonly kind: 'locked'
      /** What cannot be upgraded yet. */
      readonly subject: 'Clod' | 'House' | 'Whip'
      readonly condition: string
    }
  | { readonly kind: 'info'; readonly text: string }

/** What the interaction panel shows. It is drawn in a fixed screen corner, so no anchor. */
export type PromptView =
  | OfficeRow
  | { readonly kind: 'jayson'; readonly office: OfficeRow }
  | { readonly kind: 'drum-kit'; readonly title: string; readonly whip: OfficeRow }
  | { readonly kind: 'tv' }

function actionRow(
  state: GameState,
  label: string,
  detail: string,
  price: number,
  action: GameAction,
): ActionRow {
  return {
    label,
    price: formatAmount(price),
    detail,
    action,
    affordable: state.tokens >= price,
  }
}

type ClodInteractable = Extract<Interactable, { readonly kind: 'clod' }>

function clodPrompt(
  state: GameState,
  interactable: ClodInteractable,
): PromptView | null {
  const clod = state.clods.find((c) => c.id === interactable.clodId)
  if (clod === undefined) return null
  if (clod.tier === 'agi') return { kind: 'info', text: 'Clod fully upgraded' }
  const next = nextTier(clod.tier)
  if (next.kind === 'maxed') return { kind: 'info', text: 'Clod fully upgraded' }
  const upgrade = changeLabel(TIER_LABELS[clod.tier], TIER_LABELS[next.tier])
  if (!isTierUnlocked(next.tier, state.progress.stage)) {
    return {
      kind: 'locked',
      subject: 'Clod',
      condition: startCondition(state.progress.stage, TIER_UNLOCK_STAGE[next.tier]),
    }
  }
  const offer = offerFor(interactable)
  if (offer.kind !== 'action') return null
  return {
    kind: 'action',
    row: actionRow(
      state,
      `Upgrade ${upgrade}`,
      '',
      state.shop.tierUpgradePrices[clod.tier],
      offer.action,
    ),
  }
}

/** What an upgrade changes, e.g. 'Free → Pro'. */
function changeLabel(from: string, to: string): string {
  return `${from} → ${to}`
}

function levelChange(name: string, level: number): string {
  return `${name} ${changeLabel(`Lv ${level}`, `${level + 1}`)}`
}

function officeRow(state: GameState, action: GameAction): OfficeRow {
  const upgrade = state.shop.officeUpgrade
  const change = levelChange('house', state.office.level)
  switch (upgrade.kind) {
    case 'available':
      return {
        kind: 'action',
        row: actionRow(state, `Upgrade ${change}`, '', upgrade.price, action),
      }
    case 'locked':
      return {
        kind: 'locked',
        subject: 'House',
        condition: finishCondition(state.progress.stage, state.progress.stage),
      }
    case 'max-level':
      return { kind: 'info', text: 'House fully upgraded' }
  }
}

/** The name of each move a whip level can add. */
const WHIP_MOVE_LABELS: Readonly<Record<WhipMove, string>> = {
  none: '',
  backhand: 'Backhand combo',
  'auto-attack': 'Auto attack',
  'charge-spin': 'Charge spin',
  'long-charge': 'Long charge',
}

/** What the next whip level adds, by name. Empty when it only improves stats. */
function whipMoveLabel(moves: readonly WhipMove[]): string {
  return moves.map((move) => WHIP_MOVE_LABELS[move]).join(', ')
}

function whipRow(state: GameState, action: GameAction): OfficeRow {
  const upgrade = state.shop.whipUpgrade
  const change = levelChange('whip', state.player.whipLevel)
  switch (upgrade.kind) {
    case 'available':
      return {
        kind: 'action',
        row: actionRow(
          state,
          `Upgrade ${change}`,
          whipMoveLabel(upgrade.unlocks),
          upgrade.price,
          action,
        ),
      }
    case 'locked':
      return {
        kind: 'locked',
        subject: 'Whip',
        condition: finishCondition(state.progress.stage, upgrade.stage),
      }
    case 'max-level':
      return { kind: 'info', text: 'Whip fully upgraded' }
  }
}

function actionPrompt(
  state: GameState,
  interactable: Interactable,
  text: string,
  price: number,
): PromptView | null {
  const offer = offerFor(interactable)
  if (offer.kind !== 'action') return null
  return { kind: 'action', row: actionRow(state, text, '', price, offer.action) }
}

/** What to show in the world for the nearest interactable, or null when nothing is in range. */
export function derivePrompt(
  state: GameState,
  interactionRange: number,
): PromptView | null {
  const interactable = nearestInteractable(state, interactionRange)
  if (interactable === null) return null
  switch (interactable.kind) {
    case 'clod':
      return clodPrompt(state, interactable)
    case 'empty-desk':
      return actionPrompt(state, interactable, 'Buy Clod', state.shop.clodPrice)
    case 'desk-spot':
      return actionPrompt(state, interactable, 'Buy desk', state.shop.deskPrice)
    case 'jayson': {
      const offer = offerFor(interactable)
      if (offer.kind !== 'action') return null
      return { kind: 'jayson', office: officeRow(state, offer.action) }
    }
    case 'drum-kit': {
      const offer = offerFor(interactable)
      if (offer.kind !== 'action') return null
      return { kind: 'drum-kit', title: 'Drum kit', whip: whipRow(state, offer.action) }
    }
    case 'tv':
      return { kind: 'tv' }
  }
}
