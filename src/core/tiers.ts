import { STAGE_ORDER } from './stages'
import type { StageId } from './state/progress'
import type { SubscriptionTier } from './state/tier'

/** Tiers from worst to best. */
export const TIER_ORDER: readonly SubscriptionTier[] = [
  'free',
  'pro',
  'max',
  'ultra',
  'mythical',
  'agi',
]

/** The stage that starts when a tier unlocks. Free is open from the first stage. */
export const TIER_UNLOCK_STAGE: Readonly<Record<SubscriptionTier, StageId>> = {
  free: 'it-boots',
  pro: 'it-runs',
  max: 'it-renders',
  ultra: 'it-performs',
  mythical: 'native-pc',
  agi: 'modding',
}

/** Whether `tier` is open at `stage`. A tier unlocks as soon as its stage starts. */
export function isTierUnlocked(tier: SubscriptionTier, stage: StageId): boolean {
  return STAGE_ORDER.indexOf(TIER_UNLOCK_STAGE[tier]) <= STAGE_ORDER.indexOf(stage)
}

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
