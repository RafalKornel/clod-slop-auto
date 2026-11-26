import type { SubscriptionTier } from './state/tier'

/** Tiers from worst to best. */
export const TIER_ORDER: readonly SubscriptionTier[] = [
  'free',
  'plus',
  'pro',
  'ultra',
]

export type NextTier =
  | { readonly kind: 'upgrade'; readonly tier: SubscriptionTier }
  | { readonly kind: 'maxed' }

/** The tier a Clod would get from one upgrade. */
export function nextTier(tier: SubscriptionTier): NextTier {
  const index = TIER_ORDER.indexOf(tier)
  const next = TIER_ORDER[index + 1]
  return next === undefined
    ? { kind: 'maxed' }
    : { kind: 'upgrade', tier: next }
}
