import { STAGE_ORDER } from '../core'
import type { GameState, TierRates } from '../core'
import { progressRateLabel } from './progress-rate-model'
import { tokenCounterLabel, tokenRateLabel, tokensPerSecond } from './token-counter-model'
import { deriveTv } from './tv-model'

export type StatusView = {
  /** The caption before the token count: 'Tokens:'. */
  readonly tokensCaption: string
  /** The token count, never negative, e.g. '1.25K'. */
  readonly tokensCount: string
  /** The income per second, e.g. '+3/s', or '0/s' when no Clod works. */
  readonly tokensRateLabel: string
  /** The phase number and stage name, e.g. 'Phase 1: It boots'. */
  readonly phaseTitle: string
  /** Whole percent of the phase, e.g. '30%'. */
  readonly percentLabel: string
  /** Progress per second, e.g. '+0.40%/s', or '0%/s' when nothing advances. */
  readonly progressRateLabel: string
  /** The current sub-stage, e.g. 'Black screen'. */
  readonly subStageLabel: string
}

/**
 * The top-right box: tokens with their income per second, and where the port is. The phase is
 * the stage's 1-based place in `STAGE_ORDER`. `progressPerSecond` is the share of the stage per
 * second, from the same rate `game` advances with.
 */
export function deriveStatus(
  state: GameState,
  tokenRates: TierRates,
  frenzyIncomeMultiplier: number,
  incomeMultiplier: number,
  progressPerSecond: number,
): StatusView {
  const tv = deriveTv(state)
  const phase = STAGE_ORDER.indexOf(state.progress.stage) + 1
  return {
    tokensCaption: 'Tokens:',
    tokensCount: tokenCounterLabel(state.tokens),
    tokensRateLabel: tokenRateLabel(
      tokensPerSecond(state.clods, tokenRates, frenzyIncomeMultiplier, incomeMultiplier),
    ),
    phaseTitle: `Phase ${phase}: ${tv.currentLabel}`,
    percentLabel: tv.percentLabel,
    progressRateLabel: progressRateLabel(progressPerSecond),
    subStageLabel: tv.subStageLabel,
  }
}
