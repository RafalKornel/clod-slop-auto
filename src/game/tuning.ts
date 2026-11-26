/** Tuning values for the rules in `game`. Seconds, world units and 0..1 fractions. */
export type GameTuning = {
  readonly motivation: {
    /** Motivation lost per second by a working Clod. */
    readonly drainPerSecond: number
    /** Motivation a Clod has after a rate-limit cooldown ends. */
    readonly recoveredMotivation: number
    /** A distracted Clod drains this many times faster than a working one. */
    readonly distractedDrainMultiplier: number
  }
  readonly troll: {
    /** Body radius of a new troll. */
    readonly radius: number
    /** Health of a new troll, which is also its max health. */
    readonly maxHealth: number
    /** Seconds between spawns are drawn from this range. */
    readonly minIntervalSeconds: number
    readonly maxIntervalSeconds: number
    /** No new troll spawns while this many are in the office. */
    readonly maxSimultaneous: number
    /** A walking troll this close to its target starts spamming. */
    readonly arrivalDistance: number
    /** Free space between a desk and the troll's spot below it. */
    readonly deskGap: number
  }
  readonly whip: {
    /** How far from the player the whip reaches. */
    readonly range: number
    /** Radius of a Clod's hit circle, centred on its seat. */
    readonly clodHitRadius: number
    /** Full width of the sweep arc, in radians. */
    readonly arcWidth: number
    /** Seconds the whip stays swinging, which is also its cooldown. */
    readonly swingSeconds: number
    /** Motivation a hit adds to a Clod (up to 1). */
    readonly refillPerHit: number
    /** A hit on a Clod at or above this motivation rate-limits it. */
    readonly rateLimitFrom: number
    readonly rateLimitSeconds: number
    /** Tokens for a hit on a Clod with zero motivation. */
    readonly maxTokens: number
    /** Every hit that is not ignored or rate-limiting pays at least this. */
    readonly minTokensPerHit: number
    /** Health a troll loses per hit. */
    readonly trollDamage: number
  }
  readonly progress: {
    /** Stage completion gained per second by each working Clod. */
    readonly perWorkingClodPerSecond: number
  }
  readonly shop: {
    /** Price multiplier applied after each purchase. */
    readonly priceGrowth: number
  }
}

export const DEFAULT_GAME_TUNING: GameTuning = {
  motivation: {
    drainPerSecond: 0.08,
    recoveredMotivation: 0.5,
    distractedDrainMultiplier: 2,
  },
  troll: {
    radius: 10,
    maxHealth: 3,
    minIntervalSeconds: 25,
    maxIntervalSeconds: 45,
    maxSimultaneous: 2,
    arrivalDistance: 3,
    deskGap: 6,
  },
  whip: {
    range: 56,
    clodHitRadius: 6,
    arcWidth: 1.6,
    swingSeconds: 0.35,
    refillPerHit: 0.2,
    rateLimitFrom: 0.98,
    rateLimitSeconds: 3,
    maxTokens: 10,
    minTokensPerHit: 1,
    trollDamage: 1,
  },
  progress: { perWorkingClodPerSecond: 0.004 },
  shop: { priceGrowth: 1.5 },
}
