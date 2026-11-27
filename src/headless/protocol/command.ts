import type { GameAction } from '../../core'
import type { BuyOrder } from '../control/buy-controller'
import type { WalkTarget } from '../control/targets'
import type { WaitOrder } from '../control/wait-controller'
import type { WhipOrder } from '../control/whip-controller'

/** Everything that can be asked of a headless game. */
export type Command =
  | { readonly kind: 'snapshot' }
  | { readonly kind: 'observe' }
  /** Raw time: advance this many fixed steps. */
  | { readonly kind: 'step'; readonly count: number }
  /** Raw time: advance this many seconds of game time. */
  | { readonly kind: 'run'; readonly seconds: number }
  /** Raw input: applied on the next step. */
  | { readonly kind: 'action'; readonly action: GameAction }
  /** Starts a new run with this seed. */
  | { readonly kind: 'seed'; readonly seed: number }
  /** Starts a new run with the current seed. */
  | { readonly kind: 'reset' }
  /** How fast time-taking commands play: handled by the process serving stdin. */
  | { readonly kind: 'pace'; readonly mode: 'fast' | 'realtime' }
  | { readonly kind: 'quit' }
  | ({ readonly kind: 'wait'; readonly seconds: number } & WaitOrder)
  | { readonly kind: 'walk'; readonly target: WalkTarget }
  | ({ readonly kind: 'whip'; readonly seconds: number } & WhipOrder)
  | { readonly kind: 'buy'; readonly order: BuyOrder }
  | { readonly kind: 'feedback'; readonly text: string }
