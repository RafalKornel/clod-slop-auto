import type { Door, HouseLayout, WallLine } from './house'

/*
 * Jayson's apartment (docs/art/APARTMENT_PLAN.md): the one wall and door layout that the game
 * draws and collides with. Plain one-line entries: `tools/apartment_preview.py` reads this file as
 * text, list by list.
 * Outer walls (12 thick) are centred 6 units outside the house; interior walls (8 thick) on the
 * shared room edge. Wall ends get a post cap, so the outer corners are closed by posts.
 */
export const APARTMENT_WALLS: readonly WallLine[] = [
  { axis: 'horizontal', at: -6, from: -6, to: 1126, thickness: 12 },
  { axis: 'horizontal', at: 546, from: -6, to: 1126, thickness: 12 },
  { axis: 'vertical', at: 1126, from: -6, to: 546, thickness: 12 },
  { axis: 'vertical', at: -6, from: -6, to: 360, thickness: 12 },
  { axis: 'vertical', at: -6, from: 450, to: 546, thickness: 12 },
  { axis: 'vertical', at: 640, from: 0, to: 360, thickness: 8 },
  { axis: 'vertical', at: 800, from: 0, to: 450, thickness: 8 },
  { axis: 'vertical', at: 960, from: 0, to: 540, thickness: 8 },
  { axis: 'horizontal', at: 360, from: 0, to: 800, thickness: 8 },
  { axis: 'horizontal', at: 450, from: 800, to: 960, thickness: 8 },
  { axis: 'horizontal', at: 192, from: 960, to: 1120, thickness: 8 },
]

/**
 * The open sides of the back deck: its outer (left) edge and its edge above the shed, cut by the
 * stairs. The thickness is the drawn rail's (`railing-v` is 16 wide, `railing-h` 18 high).
 */
export const APARTMENT_RAILINGS: readonly WallLine[] = [
  { axis: 'vertical', at: 0, from: 360, to: 450, thickness: 16 },
  { axis: 'horizontal', at: 450, from: 0, to: 800, thickness: 18 },
]

/**
 * Door gaps, 80 wide, centred where the old 48-wide doors were. With the posts on both sides a door
 * leaves 70 units clear (interior post caps are 10 wide): room for the largest troll (radius 26).
 * The deck stairs sit in the gap of the deck railing, which has no posts.
 */
export const APARTMENT_DOORS: readonly Door[] = [
  { axis: 'vertical', at: 640, from: 128, to: 208, look: { kind: 'leaf', hinge: 'from', swing: 1 } },
  { axis: 'horizontal', at: 360, from: 280, to: 360, look: { kind: 'leaf', hinge: 'from', swing: 1 } },
  { axis: 'vertical', at: 800, from: 264, to: 344, look: { kind: 'leaf', hinge: 'to', swing: 1 } },
  { axis: 'horizontal', at: 450, from: 704, to: 784, look: { kind: 'stairs' } },
  { axis: 'vertical', at: 960, from: 284, to: 364, look: { kind: 'leaf', hinge: 'to', swing: 1 } },
  { axis: 'horizontal', at: 192, from: 1000, to: 1080, look: { kind: 'leaf', hinge: 'from', swing: 1 } },
]

export const APARTMENT_HOUSE: HouseLayout = {
  walls: APARTMENT_WALLS,
  railings: APARTMENT_RAILINGS,
  doors: APARTMENT_DOORS,
}
