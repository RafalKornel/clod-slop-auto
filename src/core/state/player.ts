import type { Vec2 } from '../math/vec2'
import type { ChargeBuild, ChargeHold, SpinStart, SwingStart, Whip, WhipTargetId } from './whip'

export type { SwingStart, Whip } from './whip'

export type Direction = 'up' | 'down' | 'left' | 'right'

export type Motion = 'still' | 'walking'

/**
 * A push an enemy gave the player. `game` starts it; `physics` slides the player
 * out to `distance` from `from`, along the line from `from` through the player,
 * stopped by walls. `physics` clears it on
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
  /** Seconds until any enemy can push the player again. 0 when a push can start. Never negative. */
  readonly repelCooldownSeconds: number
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
  /** Seconds until any enemy can push the player again. 0 when a push can start. Never negative. */
  readonly repelCooldownSeconds: number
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
    this.repelCooldownSeconds = data.repelCooldownSeconds
    this.speedBoost = data.speedBoost
  }

  /** The charge building now, alone or alongside a lash. */
  get charge(): ChargeHold {
    const { whip } = this
    if (whip.kind === 'swinging') return whip.charge
    if (whip.kind !== 'charging') return { kind: 'none' }
    const { seconds, level, walkMultiplier } = whip
    return { kind: 'building', seconds, level, walkMultiplier }
  }

  /** Walking speed multiplier from the speed boost and a charging whip. 1 when neither applies. */
  get speedMultiplier(): number {
    const { speedBoost, charge: hold } = this
    const boost = speedBoost.kind === 'boosted' ? speedBoost.multiplier : 1
    const charge = hold.kind === 'building' ? hold.walkMultiplier : 1
    return boost * charge
  }

  /** This player with its speed boost set to `boost`. Everything else is unchanged. */
  withSpeedBoost(boost: SpeedBoost): Player {
    return this.with({ speedBoost: boost })
  }

  /** This player with `repel` set. Everything else is unchanged. */
  withRepel(repel: Repel): Player {
    return this.with({ repel })
  }

  /** This player with the next push by an enemy possible in `seconds`. */
  withRepelCooldown(seconds: number): Player {
    return this.with({ repelCooldownSeconds: seconds })
  }

  /** This player at `position`, facing `facing`, walking or standing still as `motion` says. */
  movedTo(position: Vec2, facing: Direction, motion: Motion): Player {
    return this.with({ position, facing, motion })
  }

  /** This player with a new swing started at once. Any swing in progress is cancelled; a charge goes on. */
  startSwing(swing: SwingStart): Player {
    return this.with({ whip: { ...swing, kind: 'swinging', progress: 0, hitIds: [], charge: this.charge } })
  }

  /**
   * This player with its swing moved on to `progress`. Reaching 1 or more ends
   * the swing: the whip is ready again, or just charging if a charge is building. Without a swing in progress, unchanged.
   */
  advanceSwing(progress: number): Player {
    const { whip } = this
    if (whip.kind !== 'swinging') return this
    if (progress < 1) return this.with({ whip: { ...whip, progress } })
    if (whip.charge.kind === 'none') return this.withWhipReady()
    return this.with({ whip: { ...whip.charge, kind: 'charging' } })
  }

  /** This player with `ids` added to what the swing has hit. Without a swing in progress, unchanged. */
  recordSwingHits(ids: readonly WhipTargetId[]): Player {
    const { whip } = this
    if (whip.kind !== 'swinging' || ids.length === 0) return this
    return this.with({ whip: { ...whip, hitIds: [...whip.hitIds, ...ids] } })
  }

  /** This player with the charge set to `charge`. A swing in progress goes on alongside it. */
  withCharge(charge: ChargeBuild): Player {
    const { whip } = this
    if (whip.kind !== 'swinging') return this.with({ whip: { ...charge, kind: 'charging' } })
    return this.with({ whip: { ...whip, charge: { ...charge, kind: 'building' } } })
  }

  /** This player with any charge let go. A swing in progress goes on. */
  withoutCharge(): Player {
    const { whip } = this
    if (whip.kind === 'charging') return this.withWhipReady()
    if (whip.kind !== 'swinging') return this
    return this.with({ whip: { ...whip, charge: { kind: 'none' } } })
  }

  /** This player with a spin started at once, at progress 0. */
  startSpin(spin: SpinStart): Player {
    return this.with({ whip: { ...spin, kind: 'spinning', progress: 0, chargeQueued: false } })
  }

  /**
   * This player with its spin moved on to `progress`. Reaching 1 or more ends the spin and the
   * whip is ready again. Without a spin in progress, unchanged.
   */
  advanceSpin(progress: number): Player {
    const { whip } = this
    if (whip.kind !== 'spinning') return this
    if (progress >= 1) return this.with({ whip: { kind: 'ready' } })
    return this.with({ whip: { ...whip, progress } })
  }

  /** This player with its spin's next charge queued or not. Without a spin in progress, unchanged. */
  withSpinChargeQueued(queued: boolean): Player {
    const { whip } = this
    if (whip.kind !== 'spinning') return this
    return this.with({ whip: { ...whip, chargeQueued: queued } })
  }

  /** This player with the whip ready, whatever it was doing. */
  withWhipReady(): Player {
    return this.with({ whip: { kind: 'ready' } })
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
      repelCooldownSeconds: this.repelCooldownSeconds,
      speedBoost: this.speedBoost,
      ...changes,
    })
  }
}
