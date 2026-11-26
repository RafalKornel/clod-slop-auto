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
    /** Health of a new troll. */
    readonly health: number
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
    /** How close a Clod's seat must be to the whip target to be hit. */
    readonly hitRadius: number
    /** Full width of the sweep arc, in radians. */
    readonly arcWidth: number
    /** Seconds the whip stays swinging, which is also its cooldown. */
    readonly swingSeconds: number
    /** Whipping a Clod below this motivation helps it. */
    readonly usefulBelow: number
    /** Whipping a Clod at or above this motivation rate-limits it. */
    readonly overWhipFrom: number
    readonly rateLimitSeconds: number
    /** Tokens for whipping a Clod with zero motivation. */
    readonly maxTokens: number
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
    health: 3,
    minIntervalSeconds: 25,
    maxIntervalSeconds: 45,
    maxSimultaneous: 2,
    arrivalDistance: 3,
    deskGap: 6,
  },
  whip: {
    range: 56,
    hitRadius: 28,
    arcWidth: 1.6,
    swingSeconds: 0.35,
    usefulBelow: 0.7,
    overWhipFrom: 0.9,
    rateLimitSeconds: 3,
    maxTokens: 10,
  },
  progress: { perWorkingClodPerSecond: 0.004 },
  shop: { priceGrowth: 1.5 },
}
