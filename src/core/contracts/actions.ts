import type { Vec2 } from '../math/vec2'
import type { ClodId, DeskId, DeskSpotId } from '../state/ids'
import type { StageId } from '../state/progress'
import type { TutorialStepId } from '../state/tutorial'
import type { WhipLab } from '../state/whip-lab'

export type WhipAim =
  | { readonly kind: 'facing' }
  | { readonly kind: 'point'; readonly target: Vec2 }

/** A cheat from the debug menu. Free, and usable from anywhere. */
export type DebugCommand =
  | { readonly kind: 'add-tokens'; readonly amount: number }
  /** `share` is a fraction of the current stage, 0..1. */
  | { readonly kind: 'add-progress'; readonly share: number }
  /** Starts `stage` from zero, with every stage before it done. */
  | { readonly kind: 'jump-to-stage'; readonly stage: StageId }
  | { readonly kind: 'upgrade-office' }
  | { readonly kind: 'upgrade-whip' }
  /** Sets the whip level directly, down as well as up (0 to the highest level). */
  | { readonly kind: 'set-whip-level'; readonly level: number }
  /** Sets the whip feel switches for A/B testing. */
  | { readonly kind: 'set-whip-lab'; readonly lab: WhipLab }
  | { readonly kind: 'toggle-recursive-subagents' }
  /** Starts the tutorial again with nothing taught yet. */
  | { readonly kind: 'restart-tutorial' }
  /** Turns the whole tutorial off. */
  | { readonly kind: 'skip-tutorial' }

/** What the player tells the tutorial's card. */
export type TutorialCommand =
  /** Moves on from the explaining card `step`. Ignored if another card is on screen. */
  { readonly kind: 'next'; readonly step: TutorialStepId }

/** What the player wants to do during one simulation step. */
export type GameAction =
  /** Applies to one step only. No move action means standing still. */
  | { readonly kind: 'move'; readonly direction: Vec2 }
  /** The whip button went down this step. */
  | { readonly kind: 'whip'; readonly aim: WhipAim }
  /** The whip button is held down during this step (sent every step while held, press step included). */
  | { readonly kind: 'whip-held' }
  /** Use the nearest interactable in range (the E key). */
  | { readonly kind: 'interact' }
  /** Targeted actions, for clicks on a prompt. The player must be in range. */
  | { readonly kind: 'buy-desk'; readonly spotId: DeskSpotId }
  | { readonly kind: 'buy-clod'; readonly deskId: DeskId }
  | { readonly kind: 'upgrade-clod'; readonly clodId: ClodId }
  | { readonly kind: 'upgrade-office' }
  | { readonly kind: 'upgrade-whip' }
  | { readonly kind: 'debug'; readonly command: DebugCommand }
  | { readonly kind: 'tutorial'; readonly command: TutorialCommand }
