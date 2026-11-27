import type { MilestoneId } from '../milestones'
import type { EnemyKind } from '../state/enemy'
import type { ClodId, DeskId, DeskSpotId, EnemyId, SubagentId } from '../state/ids'
import type { ModelKind } from '../state/model'
import type { StageId } from '../state/progress'
import type { SubscriptionTier } from '../state/tier'
import type { SpinPower, SweepDirection } from '../state/whip'

export type PurchaseRejection =
  | 'not-enough-tokens'
  /** The player is too far from the thing they tried to use. */
  | 'out-of-range'
  /** Buying a Clod at a desk that already has one. */
  | 'desk-occupied'
  | 'unknown-desk'
  | 'unknown-desk-spot'
  /** The desk spot is still locked by its milestone gate. */
  | 'desk-spot-locked'
  | 'unknown-clod'
  | 'tier-maxed'
  /** The Clod's next tier is not unlocked at the current stage yet. */
  | 'tier-locked'
  /** The current stage is not finished yet. */
  | 'office-upgrade-locked'
  | 'office-max-level'
  | 'whip-max-level'

/** Something that happened during a step, for sound and visual feedback. */
export type GameEvent =
  /** The whip started a lash. A backhand lash (`direction` -1) is a combo follow-up. */
  | { readonly kind: 'whip-cracked'; readonly aimAngle: number; readonly direction: SweepDirection }
  /** A lash's tip snapped (the crack), or a spin finished another turn. `level` is the whip level. */
  | { readonly kind: 'whip-snapped'; readonly level: number }
  /** A held whip reached a new charge level. */
  | { readonly kind: 'whip-charged'; readonly power: SpinPower }
  /** A charged whip was released and started spinning. */
  | { readonly kind: 'whip-spun'; readonly power: SpinPower }
  | {
      readonly kind: 'clod-whipped'
      readonly clodId: ClodId
      readonly tokensEarned: number
      /** Motivation the hit added to the Clod (share of 1, after the cap at 1). */
      readonly motivationGained: number
      /** The tokens were a critical hit (`tokensEarned` already includes the multiplier). */
      readonly tokensCritical: boolean
      /** The motivation was a critical refill (`motivationGained` already includes the multiplier). */
      readonly motivationCritical: boolean
    }
  /**
   * A working Clod's progress tick completed: it advanced its stage by `share` (a fraction of the
   * stage, 0..1) over the tick, including any critical bonus. Emitted once per tick, not per step.
   */
  | {
      readonly kind: 'clod-progressed'
      readonly clodId: ClodId
      readonly share: number
      readonly critical: boolean
    }
  /**
   * The office's progress tick completed, in the `tokens` progress mode: the stage advanced by
   * `share` (a fraction of the stage, 0..1) over the tick, including any critical bonus.
   */
  | { readonly kind: 'office-progressed'; readonly share: number; readonly critical: boolean }
  /** A critical token hit spawned a subagent for the Clod `ownerId`. */
  | {
      readonly kind: 'subagent-spawned'
      readonly subagentId: SubagentId
      readonly ownerId: ClodId
      readonly model: ModelKind
    }
  /**
   * The whip hit a subagent. `tokensEarned` is a whole number, at least 1, and includes any
   * critical multiplier.
   */
  | {
      readonly kind: 'subagent-whipped'
      readonly subagentId: SubagentId
      readonly ownerId: ClodId
      readonly tokensEarned: number
      readonly critical: boolean
    }
  /**
   * A working Clod earned its steady income of `tokens` (a fraction of a token) over `seconds` of
   * simulated time this step, its subagents' income included. Paid in whole tokens elsewhere.
   */
  | { readonly kind: 'clod-income'; readonly clodId: ClodId; readonly tokens: number; readonly seconds: number }
  | { readonly kind: 'clod-started-fleeing'; readonly clodId: ClodId }
  /** Unused: nothing rate-limits a Clod now. Kept for a later mechanic. */
  | { readonly kind: 'clod-rate-limited'; readonly clodId: ClodId }
  /** A whip hit filled a calm Clod's motivation and started its frenzy. */
  | { readonly kind: 'clod-frenzy-started'; readonly clodId: ClodId }
  | { readonly kind: 'clod-purchased'; readonly clodId: ClodId }
  | {
      readonly kind: 'desk-purchased'
      readonly deskId: DeskId
      readonly spotId: DeskSpotId
    }
  | {
      readonly kind: 'clod-upgraded'
      readonly clodId: ClodId
      readonly tier: SubscriptionTier
    }
  | { readonly kind: 'office-upgraded'; readonly level: number }
  | { readonly kind: 'whip-upgraded'; readonly level: number }
  | { readonly kind: 'purchase-rejected'; readonly reason: PurchaseRejection }
  /** An enemy reached the Clod it was walking to and started spamming it. */
  | { readonly kind: 'enemy-arrived'; readonly enemyId: EnemyId; readonly enemyKind: EnemyKind }
  | {
      readonly kind: 'enemy-hit'
      readonly enemyId: EnemyId
      readonly enemyKind: EnemyKind
      /** The health taken, including any critical multiplier. */
      readonly damage: number
      readonly critical: boolean
    }
  /** An enemy's hit took motivation off a Clod it spams. `motivationLost` is what was actually taken. */
  | {
      readonly kind: 'clod-drained'
      readonly clodId: ClodId
      readonly enemyId: EnemyId
      readonly enemyKind: EnemyKind
      readonly motivationLost: number
      readonly critical: boolean
    }
  /** The player's whip took an enemy to zero health. `tokensEarned` is the payout (paid by the whip, not by removal). */
  | {
      readonly kind: 'enemy-defeated'
      readonly enemyId: EnemyId
      readonly enemyKind: EnemyKind
      readonly tokensEarned: number
    }
  /** An enemy left without being defeated (for example, no Clod to spam). */
  | { readonly kind: 'enemy-removed'; readonly enemyId: EnemyId; readonly enemyKind: EnemyKind }
  /** An enemy repelled the player out of its reach. */
  | { readonly kind: 'player-repelled'; readonly enemyId: EnemyId; readonly enemyKind: EnemyKind }
  /**
   * An enemy at the TV removed `share` (a fraction of the current stage, 0..1) over the last
   * pop-up tick. Emitted once per tick, only when `share` is above 0.
   */
  | {
      readonly kind: 'progress-stolen'
      readonly enemyId: EnemyId
      readonly enemyKind: EnemyKind
      readonly share: number
    }
  | { readonly kind: 'milestone-reached'; readonly milestoneId: MilestoneId }
  | { readonly kind: 'stage-completed'; readonly stage: StageId }
  | { readonly kind: 'stage-started'; readonly stage: StageId }
