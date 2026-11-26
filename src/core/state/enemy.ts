import { distance, normalize, subtract } from '../math/vec2'
import type { Vec2 } from '../math/vec2'
import type { ClodId, EnemyId } from './ids'
import type { Clod } from './clod'

/** Every kind of enemy. A new enemy type adds its name here and a subclass of `Enemy`. */
export type EnemyKind = 'troll'

export type EnemyActivity =
  | {
      readonly kind: 'walking'
      readonly target: Vec2
      /** The Clod this enemy is walking to. */
      readonly clodId: ClodId
    }
  | { readonly kind: 'spamming'; readonly clodId: ClodId }

/** The data every enemy has. A subclass adds its own fields to this. */
export type EnemyData = {
  readonly id: EnemyId
  /** Center of the enemy's circular body. */
  readonly position: Vec2
  readonly radius: number
  /** Health left. The enemy is defeated at 0 or below. */
  readonly health: number
  readonly maxHealth: number
  readonly activity: EnemyActivity
}

/**
 * An enemy that targets and follows Clods. Generic: a subclass sets its `kind`,
 * adds its own data and overrides the behaviour methods it needs (for example
 * `engagePoint`). Visuals and sounds live outside `core`, keyed by `kind` (for
 * a subclass, use `instanceof`).
 *
 * Immutable: every change returns a new enemy of the same subclass, built by
 * `rebuild`. Never spread an enemy (`{...enemy}` loses its methods).
 */
export abstract class Enemy {
  abstract readonly kind: EnemyKind
  readonly id: EnemyId
  /** Center of the enemy's circular body. */
  readonly position: Vec2
  readonly radius: number
  /** Health left. The enemy is defeated at 0 or below. */
  readonly health: number
  readonly maxHealth: number
  readonly activity: EnemyActivity

  constructor(data: EnemyData) {
    this.id = data.id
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

  /** At 0 health or below the enemy is removed from the office. */
  get isDefeated(): boolean {
    return this.health <= 0
  }

  /** The Clod this enemy is walking to or spamming. */
  get clodId(): ClodId {
    return this.activity.clodId
  }

  /**
   * The spot this enemy walks to in order to engage a Clod at `clodAt`:
   * `spamDistance` from the Clod's centre, on the side the enemy comes from
   * (straight below it when the enemy is on top of the Clod). Override to change
   * where an enemy type stands.
   */
  engagePoint(clodAt: Vec2, spamDistance: number): Vec2 {
    const offset = subtract(this.position, clodAt)
    const direction = distance(this.position, clodAt) === 0 ? { x: 0, y: 1 } : normalize(offset)
    return {
      x: clodAt.x + direction.x * spamDistance,
      y: clodAt.y + direction.y * spamDistance,
    }
  }

  /**
   * Placeholder: what this enemy does to a Clod it hits (enemies do not hit Clods
   * yet). Returns the Clod unchanged. Override when enemies start hitting Clods.
   */
  hitClod(clod: Clod): Clod {
    return clod
  }

  /** This enemy after taking `damage`. Health may drop to 0 or below. */
  damaged(damage: number): Enemy {
    return this.with({ health: this.health - damage })
  }

  movedTo(position: Vec2): Enemy {
    return this.with({ position })
  }

  /** This enemy walking to `target`, on its way to engage `clodId`. */
  walkTo(target: Vec2, clodId: ClodId): Enemy {
    return this.with({ activity: { kind: 'walking', target, clodId } })
  }

  /** This enemy spamming `clodId`. */
  startSpamming(clodId: ClodId): Enemy {
    return this.with({ activity: { kind: 'spamming', clodId } })
  }

  /** A new enemy of the same subclass with `data`, keeping the subclass's own fields. */
  protected abstract rebuild(data: EnemyData): Enemy

  /** The base fields of this enemy, with `changes` applied. */
  protected with(changes: Partial<EnemyData>): Enemy {
    return this.rebuild({
      id: this.id,
      position: this.position,
      radius: this.radius,
      health: this.health,
      maxHealth: this.maxHealth,
      activity: this.activity,
      ...changes,
    })
  }
}
