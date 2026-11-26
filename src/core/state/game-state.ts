import type { Clod } from './clod'
import type { Office } from './office'
import type { Player } from './player'
import type { PortProgress } from './progress'
import type { Troll } from './troll'

export type Shop = {
  /** Current price of one more Clod, in tokens. */
  readonly clodPrice: number
}

export type TrollSchedule = {
  readonly secondsUntilNext: number
}

/** Plain, immutable data. Each simulation step returns a new value. */
export type GameState = {
  readonly office: Office
  readonly player: Player
  readonly clods: readonly Clod[]
  readonly trolls: readonly Troll[]
  readonly trollSchedule: TrollSchedule
  /** Whole number, never negative. */
  readonly tokens: number
  readonly shop: Shop
  readonly progress: PortProgress
  /** Number for the next new entity id. Increment when used. */
  readonly nextEntityNumber: number
}
