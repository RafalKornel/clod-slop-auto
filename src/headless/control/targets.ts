import { closestPointInRect, distance } from '../../core'
import type { GameState, Rect, Vec2 } from '../../core'

/** Something the player can walk to. */
export type WalkTarget =
  | { readonly kind: 'point'; readonly point: Vec2 }
  /** A Clod, enemy, desk or desk spot id, or `maestro-desk`, `drum-kit` or `tv`. */
  | { readonly kind: 'id'; readonly id: string }

/** Where to head for a target, and whether the player is close enough. */
export type Approach =
  | { readonly kind: 'found'; readonly goal: Vec2; readonly arrived: boolean }
  | { readonly kind: 'missing' }

/** Distance below a piece of furniture at which the player stands to use it. */
const STAND_BELOW = 18
const POINT_ARRIVAL = 4
/** Stop this much inside the interaction range, so a step's drift cannot leave it. */
const RANGE_MARGIN = 4

function furniture(state: GameState, bounds: Rect, range: number): Approach {
  const { position, radius } = state.player
  const goal = {
    x: bounds.x + bounds.width / 2,
    y: Math.min(bounds.y + bounds.height + STAND_BELOW, state.office.bounds.height - radius),
  }
  const arrived = distance(position, closestPointInRect(bounds, position)) <= range - RANGE_MARGIN
  return { kind: 'found', goal, arrived }
}

function boundsOf(state: GameState, id: string): Rect | null {
  const { office } = state
  if (id === 'maestro-desk') return office.maestroDesk.bounds
  if (id === 'drum-kit') return office.drumKit.bounds
  if (id === 'tv') return office.tv.bounds
  const place =
    office.desks.find((desk) => desk.id === id) ?? office.deskSpots.find((spot) => spot.id === id) ?? null
  return place === null ? null : place.bounds
}

/**
 * How to approach `target` so that it can be used (`range` is the interaction range). A Clod at its
 * seat is used from its desk; a Clod off its seat and an enemy are walked up to.
 */
export function approach(state: GameState, target: WalkTarget, range: number): Approach {
  const { position } = state.player
  if (target.kind === 'point') {
    return { kind: 'found', goal: target.point, arrived: distance(position, target.point) <= POINT_ARRIVAL }
  }
  const walkUp = (at: Vec2): Approach => ({ kind: 'found', goal: at, arrived: distance(position, at) <= range })
  const clod = state.clods.find((candidate) => candidate.id === target.id) ?? null
  if (clod !== null) {
    const desk = state.office.deskById(clod.deskId)
    if (desk === null) return { kind: 'missing' }
    return clod.isOffSeat ? walkUp(clod.positionAt(desk.seat)) : furniture(state, desk.bounds, range)
  }
  const enemy = state.enemies.find((candidate) => candidate.id === target.id) ?? null
  if (enemy !== null) return walkUp(enemy.position)
  const bounds = boundsOf(state, target.id)
  return bounds === null ? { kind: 'missing' } : furniture(state, bounds, range)
}
