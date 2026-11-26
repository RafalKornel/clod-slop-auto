import type { Vec2 } from '../math/vec2'
import type { ClodId, TrollId } from './ids'

export type TrollActivity =
  | { readonly kind: 'walking'; readonly target: Vec2 }
  | { readonly kind: 'spamming'; readonly clodId: ClodId }

export type Troll = {
  readonly id: TrollId
  /** Center of the troll's circular body. */
  readonly position: Vec2
  readonly radius: number
  readonly activity: TrollActivity
}
