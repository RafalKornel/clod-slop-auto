import type { Vec2 } from '../math/vec2'
import type { ClodId, DeskId } from './ids'
import type { SubscriptionTier } from './tier'

export type ClodActivity =
  | { readonly kind: 'working' }
  /**
   * Out of motivation: the Clod runs from threats and roams, at its own position
   * instead of its seat. One whip hit sends it back to work.
   */
  | {
      readonly kind: 'fleeing'
      /** Centre of the Clod's body in the office. Starts at the seat. */
      readonly position: Vec2
      /** Radians, 0 points right (+x), growing towards down (+y). */
      readonly heading: number
      /** Seconds until a roaming Clod picks a new heading. At 0 or below, `physics` picks one. */
      readonly secondsUntilTurn: number
    }
  /**
   * Walking back to its seat after a whip hit. Still a whip target, and still
   * hittable while it walks. It works again on arrival.
   */
  | { readonly kind: 'returning'; readonly position: Vec2 }
  /**
   * Cooling down after a rate limit. `position` is where the Clod froze: null when it
   * is at its seat, or the spot it was at when a hit rate-limited it while walking back.
   * It stays there until the cooldown ends. Unused: nothing rate-limits a Clod now.
   * Kept for a later mechanic.
   */
  | {
      readonly kind: 'rate-limited'
      readonly remainingSeconds: number
      readonly position: Vec2 | null
    }

/**
 * A Clod's frenzy, separate from its activity: its timer runs whatever the Clod is doing.
 * Calm to frenzied, then cooling down (no new frenzy), then calm again.
 */
export type ClodFrenzy =
  | { readonly kind: 'calm' }
  | { readonly kind: 'frenzied'; readonly remainingSeconds: number }
  | { readonly kind: 'cooling-down'; readonly remainingSeconds: number }

/**
 * A working Clod's progress since its last progress tick (see `game/progress.ts`): the seconds
 * it has worked and its share of the stage (0..1) over them, bonuses included once rolled.
 */
export type ProgressTick = {
  readonly seconds: number
  readonly share: number
}

/** The data of a Clod. Build a `Clod` from it with `new Clod(data)`. */
export type ClodData = {
  readonly id: ClodId
  readonly deskId: DeskId
  readonly tier: SubscriptionTier
  /** From 0 (none) to 1 (full). */
  readonly motivation: number
  readonly activity: ClodActivity
  readonly frenzy: ClodFrenzy
  readonly progressTick: ProgressTick
}

/**
 * A Clod has no position of its own unless it is fleeing or returning: it sits at its desk's seat.
 * Use `positionAt` to read where it is. Immutable: every change returns a new `Clod`.
 */
export class Clod {
  readonly id: ClodId
  readonly deskId: DeskId
  readonly tier: SubscriptionTier
  /** From 0 (none) to 1 (full). */
  readonly motivation: number
  readonly activity: ClodActivity
  readonly frenzy: ClodFrenzy
  readonly progressTick: ProgressTick

  constructor(data: ClodData) {
    this.id = data.id
    this.deskId = data.deskId
    this.tier = data.tier
    this.motivation = data.motivation
    this.activity = data.activity
    this.frenzy = data.frenzy
    this.progressTick = data.progressTick
  }

  /** True while the Clod is at work. */
  get isWorking(): boolean {
    return this.activity.kind === 'working'
  }

  /** True while the Clod is rate-limited after a hit and cannot be whipped for pay. */
  get isRateLimited(): boolean {
    return this.activity.kind === 'rate-limited'
  }

  /** True while the Clod is in frenzy. False while calm or cooling down. */
  get isFrenzied(): boolean {
    return this.frenzy.kind === 'frenzied'
  }

  /** True while the Clod is away from its seat: fleeing, walking back, or frozen away from its seat. */
  get isOffSeat(): boolean {
    const { activity } = this
    if (activity.kind === 'rate-limited') return activity.position !== null
    return activity.kind === 'fleeing' || activity.kind === 'returning'
  }

  /**
   * Where the Clod is: its own position while fleeing, walking back or frozen away
   * from its seat, otherwise the given seat.
   */
  positionAt(seat: Vec2): Vec2 {
    const { activity } = this
    if (activity.kind === 'rate-limited') return activity.position ?? seat
    return activity.kind === 'fleeing' || activity.kind === 'returning' ? activity.position : seat
  }

  /** This Clod with its motivation set. The caller keeps the value in range. */
  withMotivation(motivation: number): Clod {
    return this.with({ motivation })
  }

  /** This Clod with its progress tick set. Other fields are unchanged. */
  withProgressTick(progressTick: ProgressTick): Clod {
    return this.with({ progressTick })
  }

  /** A calm Clod in frenzy for `seconds`. A frenzied or cooling-down Clod is unchanged. */
  startFrenzy(seconds: number): Clod {
    if (this.frenzy.kind !== 'calm') return this
    return this.with({ frenzy: { kind: 'frenzied', remainingSeconds: seconds } })
  }

  /**
   * A frenzied Clod out of frenzy, cooling down for `cooldownSeconds`. A calm or
   * cooling-down Clod is unchanged.
   */
  endFrenzy(cooldownSeconds: number): Clod {
    if (this.frenzy.kind !== 'frenzied') return this
    return this.with({ frenzy: { kind: 'cooling-down', remainingSeconds: cooldownSeconds } })
  }

  /**
   * This Clod with its frenzy timer `seconds` further. A frenzy that runs out starts a
   * cooldown of `cooldownSeconds`, and a cooldown that runs out leaves the Clod calm.
   */
  advanceFrenzy(seconds: number, cooldownSeconds: number): Clod {
    const { frenzy } = this
    if (frenzy.kind === 'calm') return this
    const remainingSeconds = frenzy.remainingSeconds - seconds
    if (remainingSeconds > 0) {
      return this.with({ frenzy: { kind: frenzy.kind, remainingSeconds } })
    }
    if (frenzy.kind === 'frenzied') return this.endFrenzy(cooldownSeconds)
    return this.with({ frenzy: { kind: 'calm' } })
  }

  /** This Clod on the given subscription tier. */
  upgradedTo(tier: SubscriptionTier): Clod {
    return this.with({ tier })
  }

  /** This Clod back at work, whatever it was doing. Motivation is unchanged. */
  backToWork(): Clod {
    return this.with({ activity: { kind: 'working' } })
  }

  /**
   * This Clod rate-limited for `seconds` more. It freezes where it is: a fleeing or
   * walking-back Clod keeps its position, and a Clod already rate-limited keeps where
   * it froze. Also used to count the cooldown down.
   */
  rateLimitedFor(seconds: number): Clod {
    const { activity } = this
    const position =
      activity.kind === 'fleeing' || activity.kind === 'returning'
        ? activity.position
        : activity.kind === 'rate-limited'
          ? activity.position
          : null
    return this.with({ activity: { kind: 'rate-limited', remainingSeconds: seconds, position } })
  }

  /**
   * The end of a rate limit: a Clod that froze away from its seat walks back to it,
   * and one at its seat goes back to work. Motivation is unchanged.
   */
  endRateLimit(): Clod {
    const { activity } = this
    if (activity.kind !== 'rate-limited') return this
    if (activity.position === null) return this.backToWork()
    return this.with({ activity: { kind: 'returning', position: activity.position } })
  }

  /**
   * This Clod out of motivation, fleeing from `seat`. It starts with no heading
   * and a turn due at once, so `physics` picks its first heading on the next step.
   */
  startFleeing(seat: Vec2): Clod {
    return this.with({
      activity: { kind: 'fleeing', position: seat, heading: 0, secondsUntilTurn: 0 },
    })
  }

  /**
   * A fleeing Clod that a whip hit sends back to its seat, walking from where it
   * is. Any other Clod is unchanged.
   */
  startWalkingBack(): Clod {
    const { activity } = this
    if (activity.kind !== 'fleeing') return this
    return this.with({ activity: { kind: 'returning', position: activity.position } })
  }

  /**
   * A fleeing Clod moved to `position`, with the new heading and turn timer. The other
   * Clods are unchanged.
   */
  fleeTo(position: Vec2, heading: number, secondsUntilTurn: number): Clod {
    if (this.activity.kind !== 'fleeing') return this
    return this.with({ activity: { kind: 'fleeing', position, heading, secondsUntilTurn } })
  }

  /** A returning Clod moved to `position` on its way to the seat. Other Clods are unchanged. */
  walkBackTo(position: Vec2): Clod {
    if (this.activity.kind !== 'returning') return this
    return this.with({ activity: { kind: 'returning', position } })
  }

  private with(changes: Partial<ClodData>): Clod {
    return new Clod({
      id: this.id,
      deskId: this.deskId,
      tier: this.tier,
      motivation: this.motivation,
      activity: this.activity,
      frenzy: this.frenzy,
      progressTick: this.progressTick,
      ...changes,
    })
  }
}
