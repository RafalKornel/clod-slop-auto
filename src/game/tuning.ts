import type {
  DmcaLevel,
  HitBoxSize,
  ModelKind,
  StageId,
  SubscriptionTier,
  TrollLevel,
  UpgradableTier,
} from '../core'

/** What a subscription tier changes for one Clod. The free tier is the baseline. */
export type TierEffects = {
  /** Motivation a full bar holds, in points (100 is the Free bar). */
  readonly motivationCapacity: number
  /** Multiplier on motivation drain (1 is the base drain; below 1 drains slower). */
  readonly drainMultiplier: number
  /** Motivation a whip hit raises, in units of 100 points (0.2 is 20 points), before the Clod's capacity. */
  readonly refillPerHit: number
  /**
   * Motivation from which a hit would rate-limit a Clod. Unused: nothing rate-limits now.
   * Kept for a later mechanic.
   */
  readonly rateLimitFrom: number
  /** Cooldown when rate-limited, in seconds. Unused like `rateLimitFrom`, kept for a later mechanic. */
  readonly rateLimitSeconds: number
  /** Multiplier on whip token payout (rounded, at least `minTokensPerHit`). A whole number. */
  readonly tokenMultiplier: number
  /**
   * Multiplier on the steady income and whip hits of the subagents this tier's Clod owns, and on
   * troll defeats while this is the highest tier among the player's Clods. A whole number.
   */
  readonly bonusMultiplier: number
  /**
   * Steady token income of a working Clod, in whole tokens per second (must be a whole number, so
   * the income pop-ups and the HUD rate show whole numbers). Fleeing, returning or rate-limited Clods pay nothing.
   * Frenzy multiplies it by `frenzy.passiveMultiplier`.
   */
  readonly tokensPerSecond: number
}

/** Body and pursuit values of one enemy kind. */
export type EnemyTuning = {
  /** Body radius of a new enemy (physics and the drawn body). */
  readonly radius: number
  /** Size of the enemy's whip hit rectangle, centred on its body. A little bigger than the sprite. */
  readonly hitBox: HitBoxSize
  /** Health of a new enemy, which is also its max health. */
  readonly maxHealth: number
  /**
   * Tokens for whipping this enemy to zero health, before the whip multiplier and the highest
   * Clod tier's token multiplier (see `defeatMultiplier`).
   */
  readonly defeatTokens: number
  /** A walking enemy this close to the spot beside its Clod starts spamming. */
  readonly arrivalDistance: number
  /**
   * Centre-to-centre distance an enemy keeps from the Clod it walks to: just
   * touching its body. Enemies walk to the Clod itself, so they follow it.
   */
  readonly spamDistance: number
  /** Seconds between an enemy's hits on the Clod it spams. The first hit lands on arrival. */
  readonly hitIntervalSeconds: number
  /** Motivation a hit takes off the Clod it spams, in units of 100 points (0.1 is 10 points on every tier), before the Clod's capacity. */
  readonly hitMotivationLoss: number
  /** Centre-to-centre distance at which the enemy can repel the player. */
  readonly attackReach: number
  /**
   * Centre-to-centre distance the player is pushed to. It may be inside `attackReach`; a player
   * already this far away is not pushed.
   */
  readonly repelDistance: number
  /**
   * How far a whip hit that does not defeat this enemy pushes it back, away from the player
   * (world units). 0 means the enemy does not move.
   */
  readonly pushDistance: number
  /** Seconds the whip push takes. It eases out and ends early at a wall. */
  readonly pushSeconds: number
  /** Random spread (a fraction, 0.2 is ±20%) on this enemy's values in play. */
  readonly randomness: {
    /** On the motivation a hit takes off the Clod it spams. */
    readonly motivationLoss: number
    /** On the damage a whip hit takes off this enemy. */
    readonly damageTaken: number
  }
}

/** When DMCA agents spawn and what they do at the TV. */
export type DmcaTuning = {
  /** No agent spawns below this office level. */
  readonly minOfficeLevel: number
  /** No new agent spawns while this many are in the office. */
  readonly maxSimultaneous: number
  /** Seconds between spawns are drawn from this range. */
  readonly minIntervalSeconds: number
  readonly maxIntervalSeconds: number
  /**
   * What an agent at the TV removes, as a fraction of the office's progress rate (whether or not
   * the Clods work), by the agent's level.
   */
  readonly stealShareByLevel: Readonly<Record<DmcaLevel, number>>
  /**
   * An agent this close (inclusive) to the TV blocks and steals progress: the distance from its
   * centre to the nearest point of the TV's bounds.
   */
  readonly nearRadius: number
  /** World units between an agent's body and the side of the TV it stands at. */
  readonly tvGap: number
  /** Seconds of stealing between two `progress-stolen` events of an agent. */
  readonly popSeconds: number
}

/** Which trolls come: one at a time, whichever kind. */
export type TrollWave =
  /** Each troll's level is rolled by weight. */
  | {
      readonly kind: 'random'
      /** Weight of each troll level in a spawn's pick. A level with weight 0 never spawns from this entry. */
      readonly levelWeights: Readonly<Record<TrollLevel, number>>
    }
  /** A fixed mix, repeating: this many trolls of each level, in a random order. */
  | {
      readonly kind: 'swarm'
      readonly counts: Readonly<Record<TrollLevel, number>>
    }

/** When one troll spawn entry applies: a spawn picks the entry of the office's level. */
export type TrollSpawn = {
  /** No new troll spawns while this many trolls are in the office. */
  readonly maxSimultaneous: number
  /**
   * Seconds from one troll to the next: this, plus a random extra from 0 up to
   * `randomDelaySeconds`. The average wait is `baseDelaySeconds + randomDelaySeconds / 2`.
   */
  readonly baseDelaySeconds: number
  readonly randomDelaySeconds: number
  readonly wave: TrollWave
}

/** One critical rule: how often a roll is critical, and how much bigger the critical result is. */
export type CriticalChance = {
  /** Chance of a critical roll, as a fraction (0.1 is 10%). Capped at 1 once scaled by a mod. */
  readonly chance: number
  /** Multiplier on the result when the roll is critical (2 doubles it). */
  readonly multiplier: number
}

/**
 * How a level-like step (the whip level) raises a critical rule. Each step
 * scales the chance and the multiplier of the base rule: chance * (1 + chancePerStep * steps),
 * multiplier * (1 + multiplierPerStep * steps).
 */
export type CriticalMod = {
  /** Extra chance per step, as a fraction of the base chance (0.25 is +25% of the base per step). */
  readonly chancePerStep: number
  /** Extra multiplier per step, as a fraction of the base multiplier (0.1 is +10% per step). */
  readonly multiplierPerStep: number
}

/** One model size of subagent. */
export type ModelTuning = {
  /** Steady income per second while its Clod works. A whole number, at least 1. */
  readonly tokensPerSecond: number
  /** Tokens for one whip hit on it, before multipliers. A whole number, at least 1. */
  readonly hitTokens: number
  /** Seconds it lives after spawning. */
  readonly lifetimeSeconds: number
  readonly hitBox: HitBoxSize
}

/** One charge level of the whip: when it unlocks, how long to hold, and the spin it releases. */
export type SpinTuning = {
  /** Whip level that unlocks it. */
  readonly unlockLevel: number
  /** Seconds to hold after the lash ends. */
  readonly holdSeconds: number
  /** Full turns at the unlock level. */
  readonly turns: number
  /** Extra turns for each whip level above the unlock level. */
  readonly turnsPerLevel: number
  /** Reach as a multiple of the spin reach at the same whip level (see `charge.range`). */
  readonly rangeMultiplier: number
  /** Seconds each turn takes. */
  readonly secondsPerTurn: number
  /** Multiplier on the damage each hit does to an enemy. */
  readonly damageMultiplier: number
  /** Multiplier on the motivation each hit refills on a Clod. */
  readonly refillMultiplier: number
}

/** What one stage needs. See `tokenProgressPerSecond`. */
export type StageProgress = {
  /** Seconds the stage takes when the tokens held equal `tokenScale`. */
  readonly seconds: number
  /** Tokens at which the token factor of the rate is 1. */
  readonly tokenScale: number
}

/** Tuning values for the rules in `game`. Seconds, world units and 0..1 fractions. */
export type GameTuning = {
  /** Seconds after an enemy pushes the player before any enemy can push them again. */
  readonly repelCooldownSeconds: number
  readonly interaction: {
    /**
     * Largest distance from the player's centre to the nearest point of an
     * interactable's bounds (inclusive). Used by `interact` and by every
     * purchase, with the same semantics as `core`'s `nearestInteractable`.
     */
    readonly range: number
  }
  /** The tutorial's scripted moments. */
  readonly tutorial: {
    /** First stage completion at which the scripted troll comes. */
    readonly trollProgress: number
    /** Office level from which the scripted DMCA agent can come. */
    readonly dmcaOfficeLevel: number
    /** Stage completion the scripted DMCA agent waits for, so there is something to steal. */
    readonly dmcaProgress: number
    /** How far below the TV the player must be for the agent to arrive unseen. */
    readonly dmcaPlayerBelowTv: number
    /** After this long without that, the agent comes anyway. */
    readonly dmcaFallbackSeconds: number
    /** How long a Clod runs before the lesson on running away starts. */
    readonly fleeLessonSeconds: number
    /** How long a whipped Clod walks back before the lesson on returning starts. */
    readonly returnLessonSeconds: number
    /** First stage completion at which the TV lesson starts. */
    readonly tvLessonProgress: number
    /** First stage completion from which the next critical hit starts its lesson. */
    readonly criticalProgress: number
    /** Completion of the second stage from which the Clod upgrade is walked through. */
    readonly clodUpgradeProgress: number
    /** Completion of the second stage from which the house and whip upgrades are walked through. */
    readonly houseUpgradeProgress: number
    /** Seconds of normal play after a lesson before the next non-urgent one can start. */
    readonly lessonPauseSeconds: number
    /** Troll and DMCA spawn timers are kept at these until the player has had that lesson. */
    readonly heldTrollSeconds: number
    readonly heldDmcaSeconds: number
  }
  /**
   * Subagents: spawned by chance on a whip hit on a frenzied Clod (and, when recursion is on, on
   * one of its subagents).
   */
  readonly subagents: {
    readonly models: Readonly<Record<ModelKind, ModelTuning>>
    /**
     * The models a Clod of a tier spawns, and the most of each it can have alive while
     * `limitAlive` is on. With it off, the numbers only weigh which model is picked.
     */
    readonly maxPerTier: Readonly<Record<SubscriptionTier, Readonly<Record<ModelKind, number>>>>
    /**
     * Subagents a whip hit on a frenzied Clod spawns on average, per whip level (index 0 is the
     * starting whip), before the tier multiplier. Independent of criticals. The whole part always
     * spawns and the fraction is the chance of one more.
     */
    readonly spawnsPerHitByWhipLevel: readonly [number, ...number[]]
    /** Multiplies `spawnsPerHitByWhipLevel` by the Clod's tier. */
    readonly tierSpawnMultiplier: Readonly<Record<SubscriptionTier, number>>
    /** How far apart from its Clod a subagent appears, so the Clod does not hide it. */
    readonly spawnSideOffset: number
    /** Chance that a whip hit on a subagent spawns another, when recursive spawning is on. */
    readonly recursiveSpawnChance: number
    /** Whether `maxPerTier` caps the alive subagents. Off, a Clod can have any number. */
    readonly limitAlive: boolean
    /** Whether recursive spawning is on in a new game. */
    readonly recursiveByDefault: boolean
  }
  /** Per-tier effects, worst to best. */
  readonly tiers: Readonly<Record<SubscriptionTier, TierEffects>>
  readonly motivation: {
    /** Motivation lost per second by a working Clod on Free, in units of 100 points (0.08 is 8 points). Tiers scale it and divide by their capacity. */
    readonly drainPerSecond: number
    /** Motivation a Clod has after a rate-limit cooldown ends. */
    readonly recoveredMotivation: number
    /** A Clod walking back to its seat works again once this close to it. */
    readonly returnArrivalDistance: number
  }
  /**
   * Body stats of every enemy kind. Generic enemy rules read them through
   * `enemyTuning` (in `enemy-tuning.ts`), which picks the troll's level.
   */
  readonly enemies: {
    readonly troll: Readonly<Record<TrollLevel, EnemyTuning>>
    /**
     * The DMCA agent goes for the TV, not a Clod, so its `spamDistance`, `hitIntervalSeconds`,
     * `hitMotivationLoss` and `randomness.motivationLoss` are unused. Each level is set at spawn
     * from the office level (see `dmcaLevelFor`).
     */
    readonly dmcaAgent: Readonly<Record<DmcaLevel, EnemyTuning>>
  }
  /** DMCA agent spawning and stealing. */
  readonly dmca: DmcaTuning
  /** When new trolls spawn. */
  readonly troll: {
    /** Spawn rules per office level. Index 0 is office level 1. A higher level uses the last entry. */
    readonly byOfficeLevel: readonly [TrollSpawn, ...TrollSpawn[]]
  }
  readonly whip: {
    /** How far from the player the starting whip reaches. */
    readonly range: number
    /** Size of a Clod's hit rectangle, centred on its seat. A little bigger than the sprite. */
    readonly clodHitBox: HitBoxSize
    /** Full width of the starting whip's sweep arc, in radians (about 92 degrees). */
    readonly arcWidth: number
    /**
     * Seconds a swing of the starting whip lasts before `swingSpeedLossByLevel`, which is also its
     * cooldown: presses during a swing are ignored.
     */
    readonly swingSeconds: number
    /** Tokens a hit on a Clod pays before the tier, frenzy and income multipliers. */
    readonly tokensPerHit: number
    /** Every hit that is not ignored pays at least this. */
    readonly minTokensPerHit: number
    /** Random spread (a fraction, 0.2 is ±20%) on the values of a whip hit on a Clod. */
    readonly randomness: {
      /** On the tokens a hit pays. */
      readonly tokens: number
      /** On the motivation a hit refills. */
      readonly motivationGain: number
    }
    /** Whip upgrades, bought at the drum kit. Each level adds the steps below. */
    readonly upgrade: {
      /** Highest whip level. */
      readonly maxLevel: number
      /** Price in tokens of the upgrade to each level. Index 0 is level 1. */
      readonly prices: readonly [number, ...number[]]
      /** Extra reach per level, in world units, before `rangeBonusByLevel`. */
      readonly rangeStep: number
      /**
       * Bonus on the swing's reach at each level, as a fraction of that level's reach (0.05 is +5%).
       * Index 0 is the starting whip; a level above the list uses the last entry. Spins have their
       * own reach (see `charge.range`).
       */
      readonly rangeBonusByLevel: readonly [number, ...number[]]
      /** Extra arc width per level, in radians. At the highest level the arc must stay below PI. */
      readonly arcStep: number
      /** Seconds each level takes off a swing. At the highest level the swing must stay above 0. */
      readonly swingSecondsStep: number
      /**
       * Share of the swing speed lost at each level, as a fraction (0.33 is 33% slower). Index 0 is
       * the starting whip; a level above the list uses the last entry. Applied after `swingSecondsStep`.
       */
      readonly swingSpeedLossByLevel: readonly [number, ...number[]]
      /**
       * Extra motivation a hit on a Clod refills per level (added to the tier's refill).
       * It also adds the same amount of damage to an enemy hit, since damage is the refill.
       */
      readonly refillStep: number
      /** Extra whip push per level, as a fraction of the enemy's push distance (0.2 is +20% per level). */
      readonly pushStep: number
    }
    /** Lash progress (0..1) at which the tip snaps: the crack sound and spark. */
    readonly snapProgress: number
    /** The backhand combo: a press late in a lash chains a lash back the other way at once. */
    readonly backhand: {
      /** Whip level that unlocks it. */
      readonly unlockLevel: number
      /** Lash progress (0..1) from which a press chains the backhand. Earlier presses are ignored. */
      readonly windowStart: number
    }
    /**
     * The auto attack: the whip lashes by itself while something is in reach, chaining backhands,
     * and presses no longer lash.
     */
    readonly auto: {
      /** Whip level that unlocks it. */
      readonly unlockLevel: number
      /** Multiplier on a lash's duration from the auto attack on (2 halves its speed). */
      readonly swingSecondsMultiplier: number
    }
    /**
     * Charge attacks (#14, #40): keep the whip button held and release to spin. Below the auto
     * attack the hold is counted from the end of a lash; from it, from the moment the button is held.
     */
    readonly charge: {
      /** Walking speed multiplier while charging. */
      readonly walkMultiplier: number
      /**
       * Cut to both charges' hold time at each whip level, as a fraction of the base hold (0.15 is
       * 15% shorter). Indexed by whip level, 0 to the maximum. Each row is the total cut, not added
       * on top of the row before.
       */
      readonly holdReductionByLevel: readonly [number, ...number[]]
      /** A spin's reach at whip level 0, before its `rangeMultiplier`. Independent of the swing's reach. */
      readonly range: number
      /** Extra spin reach per whip level, before its `rangeMultiplier`. */
      readonly rangeStep: number
      /** The charge spin (#14). */
      readonly charged: SpinTuning
      /** The long charge (#40): a longer hold for a bigger, stronger spin. */
      readonly overcharged: SpinTuning
    }
    /** Walking speed boost from whip swings. Each swing adds a stack. */
    readonly speedBoost: {
      /** Most stacks a boost holds. Swings past the cap keep the stacks at the cap and renew the timer. */
      readonly maxStacks: number
      /** Seconds the boost lasts after the last swing. All stacks expire together. */
      readonly durationSeconds: number
      /** Speed bonus per stack, as a fraction (0.1 is 10% faster per stack), at the starting whip. */
      readonly bonusPerStack: number
      /** Extra speed bonus per stack for each whip level (0.03 is 3% more per stack per level). */
      readonly bonusPerStackPerLevel: number
    }
  }
  /**
   * Frenzy: a whip hit that fills a calm Clod's motivation puts it in frenzy. An enemy hit ends
   * the frenzy early. Either way a cooldown follows before it can start again.
   */
  readonly frenzy: {
    /** Seconds a frenzy lasts. Hits during it do not extend it. */
    readonly durationSeconds: number
    /** Seconds after a frenzy before the Clod can enter one again. */
    readonly cooldownSeconds: number
    /**
     * Multiplier on a frenzied working Clod's steady income. Must be a whole number, so the
     * income pop-ups and the HUD rate show whole numbers.
     */
    readonly passiveMultiplier: number
    /** Multiplier on the tokens a whip hit on a frenzied Clod pays. */
    readonly whipMultiplier: number
  }
  /** Critical hits. Each rule rolls once per event it applies to. See `critical.ts` for how mods scale them. */
  readonly critical: {
    /** Whip hit on a Clod: the tokens it pays. Scaled by the whip level. */
    readonly clodTokens: CriticalChance
    /** Whip hit on a Clod: the motivation it refills. Scaled by the whip level. */
    readonly clodMotivation: CriticalChance
    /** Whip hit on an enemy: the damage it deals. Scaled by the whip level. */
    readonly enemyDamage: CriticalChance
    /** A progress tick of the office. No mod. */
    readonly progress: CriticalChance
    /** An enemy's hit on a Clod: the motivation it takes. No mod. */
    readonly trollDrain: CriticalChance
    /** How the whip level scales the Clod-hit and enemy-hit rules above. */
    readonly whipLevelMod: CriticalMod
  }
  /**
   * Port progress: while at least one Clod works, whatever the number and tiers of the working
   * Clods, the office adds this share of the stage per second:
   * (`baseShare` + (1 - `baseShare`) * min(`maxTokenFactor`, sqrt(tokens held / `tokenScale`)))
   * / `seconds`.
   */
  readonly progress: {
    /**
     * Seconds of progress between the office's progress ticks. Each tick is one
     * `office-progressed` event, and its critical roll (see `critical.progress`) is made once
     * per tick.
     */
    readonly tickSeconds: number
    /** Share of the full rate with no tokens (0..1). */
    readonly baseShare: number
    /** Cap on the token factor sqrt(tokens / `tokenScale`). */
    readonly maxTokenFactor: number
    readonly stages: Readonly<Record<StageId, StageProgress>>
  }
  /**
   * Multipliers on income, whole numbers. The whip multiplier (see `globalMultiplier`) applies to
   * all of it: passive income (Clods and subagents), whip hits on Clods and subagents, and enemy
   * defeats. A Clod's tier sets its own steady income and whip payout; a subagent's income and
   * hits, and a troll defeat, use the owning or highest tier's `bonusMultiplier` (see
   * `defeatMultiplier`).
   */
  readonly income: {
    /** Per whip level. Index 0 is the starting whip; a level above the list uses the last entry. */
    readonly whipLevelMultipliers: readonly [number, ...number[]]
  }
  readonly office: {
    /** Price in tokens of the upgrade to each level. Index 0 is level 2. */
    readonly upgradePrices: readonly [number, ...number[]]
  }
  readonly shop: {
    /**
     * Clod price by the number of Clods already owned, in tokens. Index 0 is no
     * Clods. A count past the list uses the last price. The office level has no effect.
     */
    readonly clodPrices: readonly [number, ...number[]]
    /**
     * Desk price per office level, in tokens. Index 0 is level 1. A level above
     * the list uses the last price.
     */
    readonly deskPrices: readonly [number, ...number[]]
    /** Price to move a Clod out of each tier, in tokens. Fixed for the whole game. */
    readonly tierUpgradePrices: Readonly<Record<UpgradableTier, number>>
    /** Motivation of a freshly bought Clod. */
    readonly newClodMotivation: number
  }
}

/**
 * Motivation and enemy health are both out of this many points (a full Free bar is 100).
 * Tuning values in motivation units (drain, refill, hit loss) are in units of this many points.
 */
export const POINTS_PER_UNIT = 100

/** Troll values that are the same on every level. Each level spreads these into its own entry. */
const TROLL_SHARED = {
  arrivalDistance: 3,
  hitIntervalSeconds: 1,
  pushSeconds: 0.25,
  randomness: { motivationLoss: 0.2, damageTaken: 0.25 },
} as const

/** DMCA agent values that are the same on every level. Each level spreads these into its own entry. */
const DMCA_SHARED = {
  ...TROLL_SHARED,
  maxHealth: 200,
  defeatTokens: 0,
  hitMotivationLoss: 0,
} as const

/** How close to something the player can use it; also the default reach of an agent at the TV. */
const INTERACTION_RANGE = 48

export const DEFAULT_GAME_TUNING: GameTuning = {
  repelCooldownSeconds: 2,
  interaction: { range: INTERACTION_RANGE },
  tutorial: {
    trollProgress: 0.2,
    dmcaOfficeLevel: 3,
    dmcaProgress: 0.05,
    dmcaPlayerBelowTv: 220,
    dmcaFallbackSeconds: 60,
    fleeLessonSeconds: 2,
    returnLessonSeconds: 0.75,
    tvLessonProgress: 0.05,
    criticalProgress: 0.12,
    clodUpgradeProgress: 0.01,
    houseUpgradeProgress: 0.025,
    lessonPauseSeconds: 10,
    heldTrollSeconds: 10,
    heldDmcaSeconds: 30,
  },
  tiers: {
    free: {
      motivationCapacity: 100,
      drainMultiplier: 1,
      refillPerHit: 0.2,
      rateLimitFrom: 0.98,
      rateLimitSeconds: 1,
      tokenMultiplier: 1,
      bonusMultiplier: 1,
      tokensPerSecond: 5,
    },
    pro: {
      motivationCapacity: 125,
      drainMultiplier: 0.8,
      refillPerHit: 0.25,
      rateLimitFrom: 0.985,
      rateLimitSeconds: 0.7,
      tokenMultiplier: 160,
      bonusMultiplier: 40,
      tokensPerSecond: 800,
    },
    max: {
      motivationCapacity: 150,
      drainMultiplier: 0.6,
      refillPerHit: 0.3,
      rateLimitFrom: 0.99,
      rateLimitSeconds: 0.4,
      tokenMultiplier: 1280,
      bonusMultiplier: 80,
      tokensPerSecond: 6400,
    },
    ultra: {
      motivationCapacity: 200,
      drainMultiplier: 0.4,
      refillPerHit: 0.4,
      rateLimitFrom: 1,
      rateLimitSeconds: 0.1,
      tokenMultiplier: 12800,
      bonusMultiplier: 200,
      tokensPerSecond: 64000,
    },
    mythical: {
      motivationCapacity: 225,
      drainMultiplier: 0.3,
      refillPerHit: 0.45,
      rateLimitFrom: 1,
      rateLimitSeconds: 0.1,
      tokenMultiplier: 76800,
      bonusMultiplier: 1200,
      tokensPerSecond: 384000,
    },
    agi: {
      motivationCapacity: 250,
      drainMultiplier: 0.25,
      refillPerHit: 0.5,
      rateLimitFrom: 1,
      rateLimitSeconds: 0.1,
      tokenMultiplier: 2304000,
      bonusMultiplier: 36000,
      tokensPerSecond: 11520000,
    },
  },
  motivation: {
    drainPerSecond: 0.08,
    recoveredMotivation: 0.5,
    returnArrivalDistance: 2,
  },
  enemies: {
    troll: {
      1: {
        ...TROLL_SHARED,
        radius: 10,
        maxHealth: 100,
        defeatTokens: 25,
        spamDistance: 20,
        hitMotivationLoss: 0.1,
        attackReach: 26,
        repelDistance: 32,
        pushDistance: 14,
        hitBox: { width: 36, height: 36 },
      },
      2: {
        ...TROLL_SHARED,
        radius: 13,
        maxHealth: 200,
        defeatTokens: 50,
        spamDistance: 23,
        hitMotivationLoss: 0.15,
        attackReach: 29,
        repelDistance: 33.5,
        pushDistance: 12,
        hitBox: { width: 42, height: 42 },
      },
      3: {
        ...TROLL_SHARED,
        radius: 16,
        maxHealth: 350,
        defeatTokens: 90,
        spamDistance: 26,
        hitMotivationLoss: 0.2,
        attackReach: 32,
        repelDistance: 35,
        pushDistance: 10,
        hitBox: { width: 48, height: 48 },
      },
      4: {
        ...TROLL_SHARED,
        radius: 26,
        maxHealth: 900,
        defeatTokens: 600,
        spamDistance: 36,
        hitMotivationLoss: 0.25,
        attackReach: 42,
        repelDistance: 40,
        pushDistance: 6,
        hitBox: { width: 68, height: 68 },
      },
    },
    dmcaAgent: {
      1: {
        ...DMCA_SHARED,
        radius: 11,
        // Unused, like the hit values: the agent never spams a Clod.
        spamDistance: 21,
        attackReach: 29,
        repelDistance: 33.5,
        pushDistance: 8,
        hitBox: { width: 38, height: 38 },
      },
      2: {
        ...DMCA_SHARED,
        radius: 13,
        spamDistance: 23,
        attackReach: 31,
        repelDistance: 34.5,
        pushDistance: 7,
        hitBox: { width: 42, height: 42 },
      },
      3: {
        ...DMCA_SHARED,
        radius: 15,
        spamDistance: 25,
        attackReach: 33,
        repelDistance: 35.5,
        pushDistance: 6,
        hitBox: { width: 46, height: 46 },
      },
      4: {
        ...DMCA_SHARED,
        radius: 17,
        spamDistance: 27,
        attackReach: 35,
        repelDistance: 36.5,
        pushDistance: 5,
        hitBox: { width: 50, height: 50 },
      },
    },
  },
  dmca: {
    minOfficeLevel: 2,
    maxSimultaneous: 1,
    minIntervalSeconds: 30,
    maxIntervalSeconds: 50,
    stealShareByLevel: { 1: 0.75, 2: 1, 3: 1.25, 4: 1.5 },
    nearRadius: INTERACTION_RANGE,
    tvGap: 4,
    popSeconds: 0.5,
  },
  troll: {
    // Average waits (seconds): 14.375, 9.2, 8.33, 6.75, 3.75, 3.125, each spread ±25%.
    byOfficeLevel: [
      {
        maxSimultaneous: 2,
        baseDelaySeconds: 10.78,
        randomDelaySeconds: 7.19,
        wave: {
          kind: 'random',
          levelWeights: { 1: 1, 2: 0, 3: 0, 4: 0 },
        },
      },
      {
        maxSimultaneous: 2,
        baseDelaySeconds: 6.9,
        randomDelaySeconds: 4.6,
        wave: {
          kind: 'random',
          levelWeights: { 1: 3, 2: 1, 3: 0, 4: 0 },
        },
      },
      {
        maxSimultaneous: 3,
        baseDelaySeconds: 6.25,
        randomDelaySeconds: 4.17,
        wave: {
          kind: 'random',
          levelWeights: { 1: 1, 2: 2, 3: 1, 4: 0 },
        },
      },
      {
        maxSimultaneous: 5,
        baseDelaySeconds: 5.06,
        randomDelaySeconds: 3.38,
        wave: {
          kind: 'random',
          levelWeights: { 1: 1, 2: 2, 3: 2, 4: 0 },
        },
      },
      {
        maxSimultaneous: 8,
        baseDelaySeconds: 2.81,
        randomDelaySeconds: 1.88,
        wave: { kind: 'swarm', counts: { 1: 5, 2: 2, 3: 0, 4: 1 } },
      },
      {
        maxSimultaneous: 8,
        baseDelaySeconds: 2.34,
        randomDelaySeconds: 1.57,
        wave: { kind: 'swarm', counts: { 1: 5, 2: 0, 3: 2, 4: 1 } },
      },
    ],
  },
  whip: {
    range: 44,
    clodHitBox: { width: 40, height: 40 },
    arcWidth: 1.6,
    swingSeconds: 0.55,
    tokensPerHit: 10,
    minTokensPerHit: 1,
    randomness: { tokens: 0.2, motivationGain: 0.15 },
    upgrade: {
      maxLevel: 5,
      prices: [60_000, 3_000_000, 90_000_000, 9_000_000_000, 900_000_000_000],
      rangeStep: 12,
      rangeBonusByLevel: [0.05, 0.07, 0.1, 0.13, 0.15, 0.3],
      arcStep: 0.25,
      swingSecondsStep: 0.075,
      swingSpeedLossByLevel: [0.1, 0.33, 0.33, 0.33, 0.397, 0.4305],
      refillStep: 0.05,
      pushStep: 0.2,
    },
    snapProgress: 0.4,
    backhand: { unlockLevel: 1, windowStart: 0.5 },
    auto: { unlockLevel: 3, swingSecondsMultiplier: 2 },
    charge: {
      walkMultiplier: 0.6,
      range: 44,
      rangeStep: 12,
      holdReductionByLevel: [0, 0, 0, 0.15, 0.35, 0.65],
      charged: {
        unlockLevel: 1,
        holdSeconds: 0.45,
        turns: 1.5,
        turnsPerLevel: 0.5,
        rangeMultiplier: 1.5,
        secondsPerTurn: 0.3,
        damageMultiplier: 1.5,
        refillMultiplier: 1.25,
      },
      overcharged: {
        unlockLevel: 2,
        holdSeconds: 1.3,
        turns: 3,
        turnsPerLevel: 0,
        rangeMultiplier: 2,
        secondsPerTurn: 0.26,
        damageMultiplier: 2.5,
        refillMultiplier: 1.5,
      },
    },
    speedBoost: {
      maxStacks: 3,
      durationSeconds: 1.5,
      bonusPerStack: 0.1,
      bonusPerStackPerLevel: 0.03,
    },
  },
  subagents: {
    models: {
      haiku: { tokensPerSecond: 1, hitTokens: 1, lifetimeSeconds: 3, hitBox: { width: 16, height: 16 } },
      sonnet: { tokensPerSecond: 1, hitTokens: 1, lifetimeSeconds: 5, hitBox: { width: 22, height: 22 } },
      opus: { tokensPerSecond: 3, hitTokens: 3, lifetimeSeconds: 8, hitBox: { width: 28, height: 28 } },
      fable: { tokensPerSecond: 10, hitTokens: 10, lifetimeSeconds: 12, hitBox: { width: 40, height: 40 } },
    },
    maxPerTier: {
      free: { haiku: 1, sonnet: 0, opus: 0, fable: 0 },
      pro: { haiku: 3, sonnet: 1, opus: 0, fable: 0 },
      max: { haiku: 6, sonnet: 3, opus: 1, fable: 0 },
      ultra: { haiku: 12, sonnet: 6, opus: 2, fable: 1 },
      mythical: { haiku: 12, sonnet: 6, opus: 2, fable: 1 },
      agi: { haiku: 12, sonnet: 6, opus: 2, fable: 1 },
    },
    spawnsPerHitByWhipLevel: [0.375, 0.5, 0.75, 1, 1.25, 1.5],
    tierSpawnMultiplier: { free: 1, pro: 1.25, max: 1.5, ultra: 2, mythical: 2, agi: 2 },
    spawnSideOffset: 36,
    recursiveSpawnChance: 0.2,
    limitAlive: false,
    recursiveByDefault: false,
  },
  frenzy: {
    durationSeconds: 6,
    cooldownSeconds: 6,
    passiveMultiplier: 3,
    whipMultiplier: 3,
  },
  critical: {
    clodTokens: { chance: 0.05, multiplier: 2 },
    clodMotivation: { chance: 0.05, multiplier: 1.5 },
    enemyDamage: { chance: 0.05, multiplier: 2 },
    progress: { chance: 0.025, multiplier: 3 },
    trollDrain: { chance: 0.05, multiplier: 1.5 },
    whipLevelMod: { chancePerStep: 0.25, multiplierPerStep: 0.1 },
  },
  progress: {
    tickSeconds: 0.5,
    baseShare: 0.25,
    maxTokenFactor: 2,
    stages: {
      'it-boots': { seconds: 80, tokenScale: 3e3 },
      'it-runs': { seconds: 130, tokenScale: 1e6 },
      'it-renders': { seconds: 155, tokenScale: 3e7 },
      'it-performs': { seconds: 165, tokenScale: 1e9 },
      'native-pc': { seconds: 185, tokenScale: 3e10 },
      modding: { seconds: 190, tokenScale: 1e12 },
    },
  },
  income: {
    whipLevelMultipliers: [1, 3, 9, 27, 81, 243],
  },
  office: { upgradePrices: [1_500, 900_000, 27_000_000, 900_000_000, 27_000_000_000] },
  shop: {
    clodPrices: [400, 30_000, 1_500_000, 45_000_000, 4_500_000_000, 240_000_000_000],
    deskPrices: [30, 60, 120, 240, 480],
    tierUpgradePrices: {
      free: 3_000,
      pro: 1_800_000,
      max: 54_000_000,
      ultra: 1_800_000_000,
      mythical: 54_000_000_000,
    },
    newClodMotivation: 0.6,
  },
}
