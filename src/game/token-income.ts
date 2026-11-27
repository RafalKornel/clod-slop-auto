import type { ClodId, GameEvent, GameState, StepInput } from '../core'
import { globalMultiplier } from './income-multiplier'
import { unchanged } from './step-result'
import type { Rule } from './step-result'
import { subagentTokensPerSecond } from './subagent-rate'
import type { GameTuning } from './tuning'

/**
 * Float error allowed when paying a whole token. Small steps summed over a second can land a
 * hair under a whole number, which must still pay.
 */
const PAYOUT_EPSILON = 1e-9

/** Splits `remainder + income` into the whole tokens to pay now and the fraction kept for later. */
export function splitTokenIncome(
  remainder: number,
  income: number,
): { readonly whole: number; readonly remainder: number } {
  const total = remainder + income
  const whole = Math.floor(total + PAYOUT_EPSILON)
  return { whole, remainder: Math.max(0, total - whole) }
}

/**
 * Steady token income: each working Clod earns its tier's tokens per second for this step, plus
 * those of its subagents times the Clod's tier bonus multiplier, all times the whip multiplier
 * (see `globalMultiplier`) and times `frenzy.passiveMultiplier` while frenzied.
 * Runs after the motivation rule, so a Clod that runs out this step (and starts fleeing)
 * does not earn for it. Each earning Clod emits a `clod-income` event with its own fractional
 * share. The payment is whole tokens: income that does not complete a whole token stays in
 * `tokenRemainder`.
 */
export function createTokenIncomeRule(tuning: GameTuning): Rule {
  return (state: GameState, input: StepInput) => {
    const shares = incomeShares(state, tuning, input)
    if (shares.length === 0) return unchanged(state)
    const income = shares.reduce((sum, share) => sum + share.tokens, 0)
    const { whole, remainder } = splitTokenIncome(state.tokenRemainder, income)
    const events: GameEvent[] = shares.map(({ clodId, tokens, seconds }) => ({
      kind: 'clod-income',
      clodId,
      tokens,
      seconds,
    }))
    return { state: state.earn(whole).withTokenRemainder(remainder), events }
  }
}

/** The steady income of each working Clod for this step. */
function incomeShares(
  state: GameState,
  tuning: GameTuning,
  input: StepInput,
): readonly { readonly clodId: ClodId; readonly tokens: number; readonly seconds: number }[] {
  const multiplier = globalMultiplier(state, tuning.income)
  return state.clods
    .filter((clod) => clod.isWorking)
    .map((clod) => ({
      clodId: clod.id,
      tokens:
        (tuning.tiers[clod.tier].tokensPerSecond +
          subagentTokensPerSecond(state, clod.id, tuning) *
            tuning.tiers[clod.tier].bonusMultiplier) *
        multiplier *
        (clod.isFrenzied ? tuning.frenzy.passiveMultiplier : 1) *
        input.stepSeconds,
      seconds: input.stepSeconds,
    }))
}
