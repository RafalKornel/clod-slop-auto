import { clamp } from '../math/clamp'
import { distance, normalize, subtract } from '../math/vec2'
import type { Vec2 } from '../math/vec2'
import type { ClodId, EnemyId } from './ids'
import type { Clod } from './clod'

/** Every kind of enemy. A new enemy type adds its name here and a subclass of `Enemy`. */
export type EnemyKind = 'troll' | 'dmca-agent'

export type EnemyActivity =
  | {
      readonly kind: 'walking'
      readonly target: Vec2
      /** The Clod this enemy is walking to. */
      readonly clodId: ClodId
    }
  | {
      readonly kind: 'spamming'
      readonly clodId: ClodId
      /** Seconds until the next hit on the Clod. At 0 or below, the rules land a hit. */
      readonly secondsUntilHit: number
    }
  /**
   * No Clod to go for (none left that is not fleeing): the enemy wanders the office,
   * like a fleeing Clod roams. It picks a Clod again as soon as one is free.
   */
  | {
      readonly kind: 'roaming'
      /** Radians, 0 points right (+x), growing towards down (+y). */
      readonly heading: number
      /** Seconds until a roaming enemy picks a new heading. At 0 or below, `physics` picks one. */
      readonly secondsUntilTurn: number
    }
  /** Walking to its spot beside the TV (the DMCA agent's job). */
  | {
      readonly kind: 'walking-to-tv'
      readonly target: Vec2
    }
  /** Standing beside the TV, removing progress. */
  | { readonly kind: 'at-tv' }

/**
 * The whip push an enemy is sliding under (see `EnemyTuning.pushDistance`). While pushed, the enemy
 * does not walk or pursue; it eases out from `origin` along `direction` and stops at `duration`,
 * or earlier when a wall stops it.
 */
export type EnemyPush =
  | { readonly kind: 'none' }
  | {
      readonly kind: 'pushed'
      /** The enemy's position when the push started. */
      readonly origin: Vec2
      /** Unit vector, away from the whip hit. */
      readonly direction: Vec2
      /** How far the push takes the enemy from `origin`, in world units. */
      readonly distance: number
      readonly duration: number
      /** Seconds of the push so far. */
      readonly elapsed: number
    }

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
  /** Seconds until the enemy can repel the player again. At 0 or below it repels the player in reach. */
  readonly secondsUntilAttack: number
  /** The whip push the enemy is under, if any. */
  readonly push: EnemyPush
}

/**
 * An enemy. Generic: a subclass sets its `kind`, adds its own data and overrides
 * the behaviour methods it needs (for example `engagePoint`). By default an enemy
 * targets and follows Clods; a kind that targets something else (the DMCA agent
 * targets the TV) overrides that. Visuals and sounds live outside `core`, keyed by
 * `kind` (for a subclass, use `instanceof`).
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
  readonly secondsUntilAttack: number
  readonly push: EnemyPush

  constructor(data: EnemyData) {
    this.id = data.id
    this.position = data.position
    this.radius = data.radius
    this.health = data.health
    this.maxHealth = data.maxHealth
    this.activity = data.activity
    this.secondsUntilAttack = data.secondsUntilAttack
    this.push = data.push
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

  /** The Clod this enemy is walking to or spamming, or null while roaming or going for the TV. */
  get clodId(): ClodId | null {
    if (this.activity.kind === 'walking' || this.activity.kind === 'spamming') {
      return this.activity.clodId
    }
    return null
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
   * What this enemy does to a Clod it hits: its motivation drops by `motivationLoss`
   * (down to 0). Override to change how an enemy type hits.
   */
  hitClod(clod: Clod, motivationLoss: number): Clod {
    return clod.withMotivation(clamp(clod.motivation - motivationLoss, 0, 1))
  }

  /** This enemy after taking `damage`. Health may drop to 0 or below. */
  damaged(damage: number): Enemy {
    return this.with({ health: this.health - damage })
  }

  movedTo(position: Vec2): Enemy {
    return this.with({ position })
  }

  /** This enemy with `push` as its whip push (`none` ends it). */
  withPush(push: EnemyPush): Enemy {
    return this.with({ push })
  }

  /** This enemy with its next attack on the player due in `seconds`. */
  withSecondsUntilAttack(seconds: number): Enemy {
    return this.with({ secondsUntilAttack: seconds })
  }

  /** This enemy walking to `target`, on its way to engage `clodId`. */
  walkTo(target: Vec2, clodId: ClodId): Enemy {
    return this.with({ activity: { kind: 'walking', target, clodId } })
  }

  /** This enemy spamming `clodId`, with its first hit due at once. */
  startSpamming(clodId: ClodId): Enemy {
    return this.with({ activity: { kind: 'spamming', clodId, secondsUntilHit: 0 } })
  }

  /** This enemy walking to `target`, its spot beside the TV. */
  walkToTv(target: Vec2): Enemy {
    return this.with({ activity: { kind: 'walking-to-tv', target } })
  }

  /** This enemy standing beside the TV. */
  standAtTv(): Enemy {
    return this.with({ activity: { kind: 'at-tv' } })
  }

  /** This spamming enemy with its next hit due in `seconds`. Other enemies are unchanged. */
  withSecondsUntilHit(seconds: number): Enemy {
    if (this.activity.kind !== 'spamming') return this
    return this.with({ activity: { ...this.activity, secondsUntilHit: seconds } })
  }

  /** This enemy roaming the office from a standstill (no heading yet, turn due at once). */
  startRoaming(): Enemy {
    return this.with({ activity: { kind: 'roaming', heading: 0, secondsUntilTurn: 0 } })
  }

  /**
   * This roaming enemy moved to `position`, with the new heading and turn timer. Other
   * enemies are unchanged.
   */
  roamedTo(position: Vec2, heading: number, secondsUntilTurn: number): Enemy {
    if (this.activity.kind !== 'roaming') return this
    return this.with({ position, activity: { kind: 'roaming', heading, secondsUntilTurn } })
  }

  /** A new enemy of the same subclass with `data`, keeping the subclass's own fields. */
  protected abstract rebuild(data: EnemyData): Enemy

  /** The base fields of this enemy, as plain data. */
  protected baseData(): EnemyData {
    return {
      id: this.id,
      position: this.position,
      radius: this.radius,
      health: this.health,
      maxHealth: this.maxHealth,
      activity: this.activity,
      secondsUntilAttack: this.secondsUntilAttack,
      push: this.push,
    }
  }

  /** The base fields of this enemy, with `changes` applied. */
  protected with(changes: Partial<EnemyData>): Enemy {
    return this.rebuild({ ...this.baseData(), ...changes })
  }
}
