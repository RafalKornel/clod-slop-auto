import type { Vec2 } from '../math/vec2'
import type { ClodId, EnemyId, SubagentId } from './ids'

export type Direction = 'up' | 'down' | 'left' | 'right'

export type Motion = 'still' | 'walking'

/**
 * A push an enemy gave the player. `game` starts it; `physics` slides the player
 * out to `distance` from `from`, along the line from `from` through the player,
 * stopped by walls, the Maestro's desk and the drum kit. `physics` clears it on
 * arrival or when it is stopped.
 */
export type Repel =
  | { readonly kind: 'none' }
  | {
      readonly kind: 'pushed'
      /** Centre of the enemy that pushed the player. */
      readonly from: Vec2
      /** Centre-to-centre distance the player is pushed to. */
      readonly distance: number
    }

/**
 * An arc sweep from the player's body out to `range`, `arcWidth` wide, starting
 * at `startAngle`. The swing points at `aimAngle` (a target or the facing).
 * There is no single target point.
 */
export type Whip =
  | { readonly kind: 'ready' }
  | {
      readonly kind: 'swinging'
      /** Radians, 0 points right (+x), growing towards down (+y). The direction the swing was aimed. */
      readonly aimAngle: number
      /** Where the arc begins (its trailing edge), in radians. Set when the swing starts. */
      readonly startAngle: number
      /** Full width of the arc in radians. */
      readonly arcWidth: number
      /** World units from the player's centre. */
      readonly range: number
      /** From 0 (start of the swing) to 1 (end). Back to `ready` after 1. */
      readonly progress: number
      /** Clods, enemies and subagents this swing has already hit. It cannot hit them again. */
      readonly hitIds: readonly (ClodId | EnemyId | SubagentId)[]
    }

/** What a new swing needs. Its progress starts at 0, with nothing hit yet. */
export type SwingStart = Omit<Extract<Whip, { readonly kind: 'swinging' }>, 'kind' | 'progress' | 'hitIds'>

/**
 * A movement speed boost from whip swings. Each swing adds a stack (up to a cap), and all stacks expire
 * together `secondsLeft` after the last swing. `multiplier` applies to walking speed.
 */
export type SpeedBoost =
  | { readonly kind: 'none' }
  | {
      readonly kind: 'boosted'
      /** Swings in a row that are still counting, from 1 up to the cap. */
      readonly stacks: number
      /** Walking speed multiplier, 1 plus the stacks' bonus. Above 1. */
      readonly multiplier: number
      /** Seconds until the boost expires. Above 0 while boosted. */
      readonly secondsLeft: number
    }

/** The data of the player. Build a `Player` from it with `new Player(data)`. */
export type PlayerData = {
  /** Center of the player's circular body. */
  readonly position: Vec2
  readonly radius: number
  readonly facing: Direction
  readonly motion: Motion
  readonly whip: Whip
  /** Whip upgrades bought so far. 0 is the starting whip. Never negative. */
  readonly whipLevel: number
  readonly repel: Repel
  /** Walking speed boost from whip swings. `none` when there is no boost. */
  readonly speedBoost: SpeedBoost
}

/** The player. Immutable: every change returns a new `Player`. */
export class Player {
  /** Center of the player's circular body. */
  readonly position: Vec2
  readonly radius: number
  readonly facing: Direction
  readonly motion: Motion
  readonly whip: Whip
  /** Whip upgrades bought so far. 0 is the starting whip. Never negative. */
  readonly whipLevel: number
  readonly repel: Repel
  /** Walking speed boost from whip swings. `none` when there is no boost. */
  readonly speedBoost: SpeedBoost

  constructor(data: PlayerData) {
    this.position = data.position
    this.radius = data.radius
    this.facing = data.facing
    this.motion = data.motion
    this.whip = data.whip
    this.whipLevel = data.whipLevel
    this.repel = data.repel
    this.speedBoost = data.speedBoost
  }

  /** Walking speed multiplier from the speed boost. 1 when there is no boost. */
  get speedMultiplier(): number {
    const { speedBoost } = this
    return speedBoost.kind === 'boosted' ? speedBoost.multiplier : 1
  }

  /** This player with its speed boost set to `boost`. Everything else is unchanged. */
  withSpeedBoost(boost: SpeedBoost): Player {
    return this.with({ speedBoost: boost })
  }

  /** This player with `repel` set. Everything else is unchanged. */
  withRepel(repel: Repel): Player {
    return this.with({ repel })
  }

  /** This player at `position`, facing `facing`, walking or standing still as `motion` says. */
  movedTo(position: Vec2, facing: Direction, motion: Motion): Player {
    return this.with({ position, facing, motion })
  }

  /** This player with a new swing started at once. Any swing in progress is cancelled. */
  startSwing(swing: SwingStart): Player {
    return this.with({ whip: { ...swing, kind: 'swinging', progress: 0, hitIds: [] } })
  }

  /**
   * This player with its swing moved on to `progress`. Reaching 1 or more ends
   * the swing and the whip is ready again. Without a swing in progress, unchanged.
   */
  advanceSwing(progress: number): Player {
    const { whip } = this
    if (whip.kind !== 'swinging') return this
    if (progress >= 1) return this.with({ whip: { kind: 'ready' } })
    return this.with({ whip: { ...whip, progress } })
  }

  /** This player with `ids` added to what the swing has hit. Without a swing in progress, unchanged. */
  recordSwingHits(ids: readonly (ClodId | EnemyId | SubagentId)[]): Player {
    const { whip } = this
    if (whip.kind !== 'swinging' || ids.length === 0) return this
    return this.with({ whip: { ...whip, hitIds: [...whip.hitIds, ...ids] } })
  }

  /** This player with the whip raised to `level`. The caller checks the level is allowed. */
  whipUpgradedTo(level: number): Player {
    return this.with({ whipLevel: level })
  }

  private with(changes: Partial<PlayerData>): Player {
    return new Player({
      position: this.position,
      radius: this.radius,
      facing: this.facing,
      motion: this.motion,
      whip: this.whip,
      whipLevel: this.whipLevel,
      repel: this.repel,
      speedBoost: this.speedBoost,
      ...changes,
    })
  }
}
