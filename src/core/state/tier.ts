/** A Clod's subscription, from the free tier up to the best one. */
export type SubscriptionTier = 'free' | 'pro' | 'max' | 'ultra' | 'mythical' | 'agi'

/** Every tier that can still be upgraded (all but the last). */
export type UpgradableTier = Exclude<SubscriptionTier, 'agi'>

/** One number per subscription tier, such as tokens per second. */
export type TierRates = Readonly<Record<SubscriptionTier, number>>
