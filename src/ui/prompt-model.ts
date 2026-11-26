import {
  STAGE_NAMES,
  nearestInteractable,
  nextTier,
  offerFor,
  promptAnchor,
} from '../core'
import type {
  GameAction,
  GameState,
  Interactable,
  SubscriptionTier,
  Vec2,
} from '../core'

export const TIER_LABELS: Readonly<Record<SubscriptionTier, string>> = {
  free: 'Free',
  plus: 'Plus',
  pro: 'Pro',
  ultra: 'Ultra',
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

export type PromptView =
  | { readonly kind: 'action'; readonly anchor: Vec2; readonly row: ActionRow }
  | { readonly kind: 'info'; readonly anchor: Vec2; readonly text: string }
  | {
      readonly kind: 'maestro'
      readonly anchor: Vec2
      readonly tokensLabel: string
      readonly office: OfficeRow
    }
  | { readonly kind: 'tv'; readonly anchor: Vec2 }

function priceRow(
  state: GameState,
  text: string,
  price: number,
  action: GameAction,
): ActionRow {
  return {
    label: `${text} (${price})`,
    action,
    affordable: state.tokens >= price,
  }
}

type ClodInteractable = Extract<Interactable, { readonly kind: 'clod' }>

function clodPrompt(
  state: GameState,
  interactable: ClodInteractable,
  anchor: Vec2,
): PromptView | null {
  const clod = state.clods.find((c) => c.id === interactable.clodId)
  if (clod === undefined) return null
  if (clod.tier === 'ultra') return { kind: 'info', anchor, text: 'Max tier' }
  const next = nextTier(clod.tier)
  if (next.kind === 'maxed') return { kind: 'info', anchor, text: 'Max tier' }
  const offer = offerFor(interactable)
  if (offer.kind !== 'action') return null
  return {
    kind: 'action',
    anchor,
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

function actionPrompt(
  state: GameState,
  interactable: Interactable,
  anchor: Vec2,
  text: string,
  price: number,
): PromptView | null {
  const offer = offerFor(interactable)
  if (offer.kind !== 'action') return null
  return { kind: 'action', anchor, row: priceRow(state, text, price, offer.action) }
}

/** What to show in the world for the nearest interactable, or null when nothing is in range. */
export function derivePrompt(
  state: GameState,
  interactionRange: number,
): PromptView | null {
  const interactable = nearestInteractable(state, interactionRange)
  if (interactable === null) return null
  const anchor = promptAnchor(interactable)
  switch (interactable.kind) {
    case 'clod':
      return clodPrompt(state, interactable, anchor)
    case 'empty-desk':
      return actionPrompt(state, interactable, anchor, 'Buy Clod', state.shop.clodPrice)
    case 'desk-spot':
      return actionPrompt(state, interactable, anchor, 'Buy desk', state.shop.deskPrice)
    case 'maestro-desk': {
      const offer = offerFor(interactable)
      if (offer.kind !== 'action') return null
      return {
        kind: 'maestro',
        anchor,
        tokensLabel: `Tokens: ${state.tokens}`,
        office: officeRow(state, offer.action),
      }
    }
    case 'tv':
      return { kind: 'tv', anchor }
  }
}
