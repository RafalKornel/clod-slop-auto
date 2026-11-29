import { add, clamp, distance, scale, subtract } from '../core'
import type { Office, Vec2 } from '../core'

export type BesideClod = {
  /** How far apart the subagent and its Clod are, so the Clod does not hide it. */
  readonly offset: number
  /** The whip's range: the subagent appears no further from the player than this. */
  readonly reach: number
  /** Room the subagent needs from walls. */
  readonly radius: number
}

/**
 * Where a subagent appears for a Clod standing at `clod`: beside it, as far from the player as
 * the Clod but within the whip's reach. It takes the side the next forehand sweeps over (larger
 * angles around the player), the other side when a wall or the floor's edge is in the way, and
 * the Clod's own spot when both are.
 */
export function besideClod(office: Office, clod: Vec2, player: Vec2, shape: BesideClod): Vec2 {
  const { offset, reach, radius } = shape
  const toClod = subtract(clod, player)
  const away = clamp(distance(player, clod), offset, Math.max(offset, reach))
  const aim = Math.atan2(toClod.y, toClod.x)
  // The turn around the player that puts `offset` between the two, both `away` from them.
  const turn = 2 * Math.asin(Math.min(1, offset / (2 * away)))
  const spots = [aim + turn, aim - turn].map((angle) =>
    add(player, scale({ x: Math.cos(angle), y: Math.sin(angle) }, away)),
  )
  return (
    spots.find((spot) => office.isClear(spot, radius) && !office.wallBetween(clod, spot)) ?? clod
  )
}
