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

export type Troll = {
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
