import { STAGE_MILESTONES, clamp, nextMilestone } from '../core'
import type { GameState, StageId } from '../core'

const STAGE_NAMES: Readonly<Record<StageId, string>> = {
  'it-boots': 'It boots',
}

const STAGE_NUMBERS: Readonly<Record<StageId, number>> = {
  'it-boots': 1,
}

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

export function deriveBuyClodStatus(state: GameState): BuyClodStatus {
  if (state.clods.length >= state.office.desks.length) {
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
    stageLabel: `Stage ${STAGE_NUMBERS[stage]}: ${STAGE_NAMES[stage]}`,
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
    },
  }
}
