import { formatAmount } from '../core'
import type { Clod, TierRates } from '../core'

/** Token counter label: the held tokens, never negative, like `1.25K` or `999`. */
export function tokenCounterLabel(tokens: number): string {
  return formatAmount(Math.max(0, tokens))
}

/**
 * Tokens per second the working Clods pay now: the sum of their tier rates, each times
 * `frenzyMultiplier` while that Clod is frenzied, all times `incomeMultiplier`. Others pay nothing.
 */
export function tokensPerSecond(
  clods: readonly Clod[],
  rates: TierRates,
  frenzyMultiplier: number,
  incomeMultiplier: number,
): number {
  const base = clods.reduce((sum, clod) => {
    if (!clod.isWorking) return sum
    return sum + rates[clod.tier] * (clod.isFrenzied ? frenzyMultiplier : 1)
  }, 0)
  return base * incomeMultiplier
}

/** Income line under the counter: `+3/s` or `+1.25K/s` while tokens flow, `0/s` when no Clod is working. */
export function tokenRateLabel(perSecond: number): string {
  if (perSecond <= 0) return '0/s'
  return `+${formatAmount(perSecond)}/s`
}
