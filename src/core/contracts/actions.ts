import type { Vec2 } from '../math/vec2'
import type { ClodId, DeskId, DeskSpotId } from '../state/ids'

export type WhipAim =
  | { readonly kind: 'facing' }
  | { readonly kind: 'point'; readonly target: Vec2 }

/** What the player wants to do during one simulation step. */
export type GameAction =
  /** Applies to one step only. No move action means standing still. */
  | { readonly kind: 'move'; readonly direction: Vec2 }
  | { readonly kind: 'whip'; readonly aim: WhipAim }
  /** Use the nearest interactable in range (the E key). */
  | { readonly kind: 'interact' }
  /** Targeted actions, for clicks on a prompt. The player must be in range. */
  | { readonly kind: 'buy-desk'; readonly spotId: DeskSpotId }
  | { readonly kind: 'buy-clod'; readonly deskId: DeskId }
  | { readonly kind: 'upgrade-clod'; readonly clodId: ClodId }
  | { readonly kind: 'upgrade-office' }
  | { readonly kind: 'upgrade-whip' }
