/** A Clod's subscription, from the free tier up to the best one. */
export type SubscriptionTier = 'free' | 'plus' | 'pro' | 'ultra'

/** Every tier that can still be upgraded (all but the last). */
export type UpgradableTier = Exclude<SubscriptionTier, 'ultra'>
