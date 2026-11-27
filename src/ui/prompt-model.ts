import {
  STAGE_NAMES,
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

export const TIER_LABELS: Readonly<Record<SubscriptionTier, string>> = {
  free: 'Free',
  pro: 'Pro',
  max: 'Max',
  ultra: 'Ultra',
  mythical: 'Mythical',
  agi: 'AGI',
}

/** A clickable row: dispatches `action` and shows the E key hint. */
export type ActionRow = {
  readonly label: string
  readonly action: GameAction
  /** False when the player lacks the tokens. Still clickable, so the game can reject it. */
  readonly affordable: boolean
}

export type OfficeRow =
  | { readonly kind: 'action'; readonly row: ActionRow }
  | { readonly kind: 'info'; readonly text: string }

/** What the interaction panel shows. It is drawn in a fixed screen corner, so no anchor. */
export type PromptView =
  | { readonly kind: 'action'; readonly row: ActionRow }
  | { readonly kind: 'info'; readonly text: string }
  | { readonly kind: 'maestro'; readonly office: OfficeRow }
  | { readonly kind: 'drum-kit'; readonly title: string; readonly whip: OfficeRow }
  | { readonly kind: 'tv' }

function priceRow(
  state: GameState,
  text: string,
  price: number,
  action: GameAction,
): ActionRow {
  return {
    label: `${text} (${formatAmount(price)})`,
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
  if (clod.tier === 'agi') return { kind: 'info', text: 'Top tier' }
  const next = nextTier(clod.tier)
  if (next.kind === 'maxed') return { kind: 'info', text: 'Top tier' }
  if (!isTierUnlocked(next.tier, state.progress.stage)) {
    const stage = STAGE_NAMES[TIER_UNLOCK_STAGE[next.tier]]
    return { kind: 'info', text: `${TIER_LABELS[next.tier]} unlocks at ${stage}` }
  }
  const offer = offerFor(interactable)
  if (offer.kind !== 'action') return null
  return {
    kind: 'action',
    row: priceRow(
      state,
      `Upgrade to ${TIER_LABELS[next.tier]}`,
      state.shop.tierUpgradePrices[clod.tier],
      offer.action,
    ),
  }
}

function officeRow(state: GameState, action: GameAction): OfficeRow {
  const upgrade = state.shop.officeUpgrade
  switch (upgrade.kind) {
    case 'available':
      return {
        kind: 'action',
        row: priceRow(
          state,
          `Upgrade office to level ${state.office.level + 1}`,
          upgrade.price,
          action,
        ),
      }
    case 'locked':
      return {
        kind: 'info',
        text: `Finish ${STAGE_NAMES[state.progress.stage]} to unlock`,
      }
    case 'max-level':
      return { kind: 'info', text: 'Office maxed' }
  }
}

/** What the next whip level adds, after the level in its prompt. Empty when it only improves stats. */
const WHIP_MOVE_LABELS: Readonly<Record<WhipMove, string>> = {
  none: '',
  backhand: ': backhand combo',
  'charge-spin': ': charge spin',
  'long-charge': ': long charge',
}

function whipRow(state: GameState, action: GameAction): OfficeRow {
  const upgrade = state.shop.whipUpgrade
  switch (upgrade.kind) {
    case 'available':
      return {
        kind: 'action',
        row: priceRow(
          state,
          `Upgrade whip to level ${state.player.whipLevel + 1}${WHIP_MOVE_LABELS[upgrade.unlocks]}`,
          upgrade.price,
          action,
        ),
      }
    case 'locked':
      return { kind: 'info', text: `Finish ${STAGE_NAMES[upgrade.stage]} to unlock` }
    case 'max-level':
      return { kind: 'info', text: 'Whip maxed' }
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
  return { kind: 'action', row: priceRow(state, text, price, offer.action) }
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
    case 'maestro-desk': {
      const offer = offerFor(interactable)
      if (offer.kind !== 'action') return null
      return { kind: 'maestro', office: officeRow(state, offer.action) }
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
