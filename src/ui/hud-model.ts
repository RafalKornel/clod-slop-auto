import {
  STAGE_MILESTONES,
  STAGE_NAMES,
  STAGE_ORDER,
  clamp,
  nextMilestone,
} from '../core'
import type { DeskId, GameState } from '../core'

export type BuyClodStatus =
  | { readonly kind: 'available' }
  | { readonly kind: 'not-enough-tokens'; readonly missing: number }
  | { readonly kind: 'no-free-desk' }

export type ProgressView = {
  readonly stageLabel: string
  /** Whole percent from 0 to 100. */
  readonly percent: number
  readonly percentLabel: string
  /** Milestone label, or a completion message when all are reached. */
  readonly milestoneLabel: string
  /** Marker positions along the bar, as whole percent. */
  readonly markerPercents: readonly number[]
}

export type ShopView = {
  readonly price: number
  readonly buyLabel: string
  readonly status: BuyClodStatus
  /** The desk a click buys at: the first without a Clod. D6 removes this button. */
  readonly targetDeskId: DeskId | null
}

export type HudModel = {
  readonly tokens: number
  readonly tokensLabel: string
  readonly progress: ProgressView
  readonly shop: ShopView
}

function tokenText(count: number): string {
  return count === 1 ? '1 token' : `${count} tokens`
}

function toPercent(fraction: number): number {
  return Math.round(clamp(fraction, 0, 1) * 100)
}

function firstFreeDeskId(state: GameState): DeskId | null {
  const taken = new Set(state.clods.map((clod) => clod.deskId))
  return state.office.desks.find((desk) => !taken.has(desk.id))?.id ?? null
}

export function deriveBuyClodStatus(state: GameState): BuyClodStatus {
  if (firstFreeDeskId(state) === null) {
    return { kind: 'no-free-desk' }
  }
  if (state.tokens < state.shop.clodPrice) {
    return {
      kind: 'not-enough-tokens',
      missing: state.shop.clodPrice - state.tokens,
    }
  }
  return { kind: 'available' }
}

function deriveProgress(state: GameState): ProgressView {
  const { stage, completion } = state.progress
  const percent = toPercent(completion)
  const next = nextMilestone(stage, completion)
  return {
    stageLabel: `Stage ${STAGE_ORDER.indexOf(stage) + 1}: ${STAGE_NAMES[stage]}`,
    percent,
    percentLabel: `${percent}%`,
    milestoneLabel:
      next.kind === 'pending' ? next.milestone.label : 'Stage complete',
    markerPercents: STAGE_MILESTONES[stage].map((m) => toPercent(m.reachedAt)),
  }
}

/** Everything the HUD displays, derived from the game state. */
export function deriveHud(state: GameState): HudModel {
  const price = state.shop.clodPrice
  return {
    tokens: state.tokens,
    tokensLabel: tokenText(state.tokens),
    progress: deriveProgress(state),
    shop: {
      price,
      buyLabel: `Buy a Clod (${tokenText(price)})`,
      status: deriveBuyClodStatus(state),
      targetDeskId: firstFreeDeskId(state),
    },
  }
}
