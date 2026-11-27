import type { GameState, TierRates } from '../core'
import { tokenCounterLabel, tokenRateLabel, tokensPerSecond } from './token-counter-model'
import { deriveTv } from './tv-model'

export type StatusView = {
  readonly tokensLabel: string
  readonly rateLabel: string
  readonly stageName: string
  readonly percentLabel: string
  readonly subStageLabel: string
}

/** The top-right box: tokens, income per second and where the port is. */
export function deriveStatus(
  state: GameState,
  tokenRates: TierRates,
  frenzyIncomeMultiplier: number,
  incomeMultiplier: number,
): StatusView {
  const { currentLabel, percentLabel, subStageLabel } = deriveTv(state)
  return {
    tokensLabel: tokenCounterLabel(state.tokens),
    rateLabel: tokenRateLabel(
      tokensPerSecond(state.clods, tokenRates, frenzyIncomeMultiplier, incomeMultiplier),
    ),
    stageName: currentLabel,
    percentLabel,
    subStageLabel,
  }
}
