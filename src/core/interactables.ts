import type { GameAction } from './contracts/actions'
import { closestPointInRect } from './math/rect'
import type { Rect } from './math/rect'
import { distance } from './math/vec2'
import type { Vec2 } from './math/vec2'
import type { GameState } from './state/game-state'
import type { ClodId, DeskId, DeskSpotId } from './state/ids'
import { isDeskSpotOpen } from './state/office'

/** Something in the office the player can use when standing close enough. */
export type Interactable =
  | {
      readonly kind: 'clod'
      readonly clodId: ClodId
      readonly deskId: DeskId
      readonly bounds: Rect
    }
  | {
      readonly kind: 'empty-desk'
      readonly deskId: DeskId
      readonly bounds: Rect
    }
  | {
      readonly kind: 'desk-spot'
      readonly spotId: DeskSpotId
      readonly bounds: Rect
    }
  | { readonly kind: 'maestro-desk'; readonly bounds: Rect }
  | { readonly kind: 'drum-kit'; readonly bounds: Rect }
  | { readonly kind: 'tv'; readonly bounds: Rect }

/** What using an interactable does. Prices are not here: see `state.shop`. */
export type InteractOffer =
  /** Dispatch this action (what `interact` resolves to, or a prompt click). */
  | { readonly kind: 'action'; readonly action: GameAction }
  /** Nothing to buy: the player only looks at it (the TV panel). */
  | { readonly kind: 'view'; readonly panel: 'tv' }

/**
 * Every interactable in the office, in tie-break order: Clods, empty desks,
 * desk spots, the Maestro's desk, the drum kit, the TV. A desk with a Clod is
 * only a `clod`, never also an `empty-desk`. Locked desk spots are left out.
 */
export function listInteractables(state: GameState): readonly Interactable[] {
  const occupied = new Set(state.clods.map((clod) => clod.deskId))
  const clods = state.clods.flatMap((clod): Interactable[] => {
    const desk = state.office.deskById(clod.deskId)
    return desk === null
      ? []
      : [
          {
            kind: 'clod',
            clodId: clod.id,
            deskId: desk.id,
            bounds: desk.bounds,
          },
        ]
  })
  const emptyDesks = state.office.desks
    .filter((desk) => !occupied.has(desk.id))
    .map(
      (desk): Interactable => ({
        kind: 'empty-desk',
        deskId: desk.id,
        bounds: desk.bounds,
      }),
    )
  const spots = state.office.deskSpots
    .filter((spot) => isDeskSpotOpen(spot, state.progress))
    .map(
      (spot): Interactable => ({
        kind: 'desk-spot',
        spotId: spot.id,
        bounds: spot.bounds,
      }),
    )
  return [
    ...clods,
    ...emptyDesks,
    ...spots,
    { kind: 'maestro-desk', bounds: state.office.maestroDesk.bounds },
    { kind: 'drum-kit', bounds: state.office.drumKit.bounds },
    { kind: 'tv', bounds: state.office.tv.bounds },
  ]
}

/**
 * The closest interactable whose bounds are within `range` of the player's
 * centre, or null. Equal distances go to the earlier one in
 * `listInteractables`. Both `game` (to resolve `interact`) and `ui` (to show
 * prompts) use this, so they always agree.
 */
export function nearestInteractable(
  state: GameState,
  range: number,
): Interactable | null {
  const player = state.player.position
  let best: Interactable | null = null
  let bestDistance = Infinity
  for (const interactable of listInteractables(state)) {
    const away = distance(
      player,
      closestPointInRect(interactable.bounds, player),
    )
    if (away <= range && away < bestDistance) {
      best = interactable
      bestDistance = away
    }
  }
  return best
}

/**
 * What the interactable offers. The Maestro's desk offers the office upgrade,
 * the drum kit the whip upgrade.
 */
export function offerFor(interactable: Interactable): InteractOffer {
  switch (interactable.kind) {
    case 'clod':
      return {
        kind: 'action',
        action: { kind: 'upgrade-clod', clodId: interactable.clodId },
      }
    case 'empty-desk':
      return {
        kind: 'action',
        action: { kind: 'buy-clod', deskId: interactable.deskId },
      }
    case 'desk-spot':
      return {
        kind: 'action',
        action: { kind: 'buy-desk', spotId: interactable.spotId },
      }
    case 'maestro-desk':
      return { kind: 'action', action: { kind: 'upgrade-office' } }
    case 'drum-kit':
      return { kind: 'action', action: { kind: 'upgrade-whip' } }
    case 'tv':
      return { kind: 'view', panel: 'tv' }
  }
}

/** Where a prompt for the interactable sits: above the middle of its top edge. */
export function promptAnchor(interactable: Interactable): Vec2 {
  const { bounds } = interactable
  return { x: bounds.x + bounds.width / 2, y: bounds.y }
}
