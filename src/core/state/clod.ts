import type { Vec2 } from '../math/vec2'
import type { ClodId, DeskId, EnemyId } from './ids'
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
  | { readonly kind: 'distracted'; readonly enemyId: EnemyId }
  | { readonly kind: 'rate-limited'; readonly remainingSeconds: number }

/** The data of a Clod. Build a `Clod` from it with `new Clod(data)`. */
export type ClodData = {
  readonly id: ClodId
  readonly deskId: DeskId
  readonly tier: SubscriptionTier
  /** From 0 (none) to 1 (full). */
  readonly motivation: number
  readonly activity: ClodActivity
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

  constructor(data: ClodData) {
    this.id = data.id
    this.deskId = data.deskId
    this.tier = data.tier
    this.motivation = data.motivation
    this.activity = data.activity
  }

  /** True while the Clod is at work. */
  get isWorking(): boolean {
    return this.activity.kind === 'working'
  }

  /** True while the Clod is rate-limited after a hit and cannot be whipped for pay. */
  get isRateLimited(): boolean {
    return this.activity.kind === 'rate-limited'
  }

  /** True while the Clod is away from its seat: fleeing, or walking back to it. */
  get isOffSeat(): boolean {
    return this.activity.kind === 'fleeing' || this.activity.kind === 'returning'
  }

  /**
   * Where the Clod is: its own position while fleeing or walking back, otherwise
   * the given seat.
   */
  positionAt(seat: Vec2): Vec2 {
    const { activity } = this
    return activity.kind === 'fleeing' || activity.kind === 'returning' ? activity.position : seat
  }

  /** This Clod with its motivation set. The caller keeps the value in range. */
  withMotivation(motivation: number): Clod {
    return this.with({ motivation })
  }

  /** This Clod on the given subscription tier. */
  upgradedTo(tier: SubscriptionTier): Clod {
    return this.with({ tier })
  }

  /** This Clod back at work, whatever it was doing. Motivation is unchanged. */
  backToWork(): Clod {
    return this.with({ activity: { kind: 'working' } })
  }

  /** This Clod rate-limited for `seconds` more. Also used to count the cooldown down. */
  rateLimitedFor(seconds: number): Clod {
    return this.with({ activity: { kind: 'rate-limited', remainingSeconds: seconds } })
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

  /** This Clod distracted by the enemy `enemyId`, which is spamming it. */
  distractedBy(enemyId: EnemyId): Clod {
    return this.with({ activity: { kind: 'distracted', enemyId } })
  }

  private with(changes: Partial<ClodData>): Clod {
    return new Clod({
      id: this.id,
      deskId: this.deskId,
      tier: this.tier,
      motivation: this.motivation,
      activity: this.activity,
      ...changes,
    })
  }
}
