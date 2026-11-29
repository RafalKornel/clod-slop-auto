import type { ClodId, EnemyId, SubagentId } from './ids'

/** Which way a lash sweeps: 1 towards larger angles (forehand), -1 towards smaller ones (backhand). */
export type SweepDirection = 1 | -1

/** How long the whip was held before release. `charged` spins, `overcharged` is the long charge (#40). */
export type ChargeLevel = 'none' | 'charged' | 'overcharged'

/** A charge that is enough to spin. */
export type SpinPower = Exclude<ChargeLevel, 'none'>

/** Something a whip upgrade level unlocks. */
export type WhipMove = 'none' | 'backhand' | 'auto-attack' | 'charge-spin' | 'long-charge'

/** What a whip hit can be: a Clod, an enemy or a subagent. */
export type WhipTargetId = ClodId | EnemyId | SubagentId

/** A charge being built up while the whip button is held. */
export type ChargeBuild = {
  /** Seconds the whip has been held since the charge began. */
  readonly seconds: number
  /** How far the charge has got. */
  readonly level: ChargeLevel
  /** Walking speed multiplier while charging, below 1. */
  readonly walkMultiplier: number
}

/** Whether a charge is building. */
export type ChargeHold = { readonly kind: 'none' } | ({ readonly kind: 'building' } & ChargeBuild)

/**
 * The whip's state.
 *
 * - `ready`: nothing going on, a press lashes.
 * - `swinging`: a lash, an arc sweep from the player's body out to `range`, `arcWidth` wide,
 *   starting at `startAngle` and sweeping in `direction`. It points at `aimAngle`.
 *   With the auto attack a charge can build during it.
 * - `charging`: the whip button is held with no lash running; releasing it spins if the charge got
 *   far enough.
 * - `spinning`: a charged spin, `turns` full turns around the player out to `range`.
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
      /** Which way the leading edge travels from `startAngle`. */
      readonly direction: SweepDirection
      /** World units from the player's centre. */
      readonly range: number
      /** From 0 (start of the swing) to 1 (end). Back to `ready` after 1. */
      readonly progress: number
      /** Clods, enemies and subagents this swing has already hit. It cannot hit them again. */
      readonly hitIds: readonly WhipTargetId[]
      /** The charge building alongside this lash. */
      readonly charge: ChargeHold
    }
  | ({ readonly kind: 'charging' } & ChargeBuild)
  | {
      readonly kind: 'spinning'
      readonly power: SpinPower
      /** Where the spin starts, in radians. The leading edge turns towards larger angles. */
      readonly startAngle: number
      /** Full turns the spin makes. */
      readonly turns: number
      /** World units from the player's centre. */
      readonly range: number
      /** Seconds the whole spin lasts. */
      readonly seconds: number
      /** From 0 (release) to 1 (end). Back to `ready` after 1. */
      readonly progress: number
      /**
       * Whether the player pressed the whip during this spin and is still holding it, so a charge
       * begins the moment the spin ends. Releasing clears it. Just holding through the spin never sets it.
       */
      readonly chargeQueued: boolean
    }

export type Swing = Extract<Whip, { readonly kind: 'swinging' }>
export type Spin = Extract<Whip, { readonly kind: 'spinning' }>
export type Charging = Extract<Whip, { readonly kind: 'charging' }>

/** What a new swing needs. Its progress starts at 0, with nothing hit yet. */
export type SwingStart = Omit<Swing, 'kind' | 'progress' | 'hitIds' | 'charge'>

/** What a new spin needs. Its progress starts at 0, with no charge queued. */
export type SpinStart = Omit<Spin, 'kind' | 'progress' | 'chargeQueued'>
