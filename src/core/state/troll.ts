import type { Vec2 } from '../math/vec2'
import type { ClodId, TrollId } from './ids'

/** Parody types of community troll, shown in the tooltip. */
export type TrollVariant = 'eta-guy' | 'old-gpu-guy' | 'fake-download-guy'

export type TrollActivity =
  | {
      readonly kind: 'walking'
      readonly target: Vec2
      /** The Clod this troll is walking to. */
      readonly clodId: ClodId
    }
  | { readonly kind: 'spamming'; readonly clodId: ClodId }

/** The data of a troll. Build a `Troll` from it with `new Troll(data)`. */
export type TrollData = {
  readonly id: TrollId
  readonly variant: TrollVariant
  /** Center of the troll's circular body. */
  readonly position: Vec2
  readonly radius: number
  /** Health left. The troll is defeated at 0 or below. */
  readonly health: number
  readonly maxHealth: number
  readonly activity: TrollActivity
}

/** A community troll. Immutable: every change returns a new `Troll`. */
export class Troll {
  readonly id: TrollId
  readonly variant: TrollVariant
  /** Center of the troll's circular body. */
  readonly position: Vec2
  readonly radius: number
  /** Health left. The troll is defeated at 0 or below. */
  readonly health: number
  readonly maxHealth: number
  readonly activity: TrollActivity

  constructor(data: TrollData) {
    this.id = data.id
    this.variant = data.variant
    this.position = data.position
    this.radius = data.radius
    this.health = data.health
    this.maxHealth = data.maxHealth
    this.activity = data.activity
  }

  /** Health left as a share of max, from 0 to 1. */
  get healthFraction(): number {
    if (this.maxHealth <= 0) return 0
    return Math.min(1, Math.max(0, this.health / this.maxHealth))
  }

  /** At 0 health or below the troll is removed from the office. */
  get isDefeated(): boolean {
    return this.health <= 0
  }

  /** The Clod this troll is walking to or spamming. */
  get clodId(): ClodId {
    return this.activity.clodId
  }

  /** This troll after taking `damage`. Health may drop to 0 or below. */
  damaged(damage: number): Troll {
    return this.with({ health: this.health - damage })
  }

  movedTo(position: Vec2): Troll {
    return this.with({ position })
  }

  /** This troll walking to `target`, on its way to spam `clodId`. */
  walkTo(target: Vec2, clodId: ClodId): Troll {
    return this.with({ activity: { kind: 'walking', target, clodId } })
  }

  /** This troll spamming `clodId`. */
  startSpamming(clodId: ClodId): Troll {
    return this.with({ activity: { kind: 'spamming', clodId } })
  }

  private with(changes: Partial<TrollData>): Troll {
    return new Troll({
      id: this.id,
      variant: this.variant,
      position: this.position,
      radius: this.radius,
      health: this.health,
      maxHealth: this.maxHealth,
      activity: this.activity,
      ...changes,
    })
  }
}
