import type { HouseLayout, Opening, WallLine } from './house'

/*
 * Jayson's apartment (docs/art/APARTMENT_PLAN.md): the one wall and opening layout that the game
 * draws and collides with. Plain one-line entries: `tools/apartment_preview.py` reads this file as
 * text, list by list.
 * Walls between two floors are centred on the shared edge (8 thick, 12 for the house's front and
 * back); the side walls (12 thick) are centred 6 units outside the house. Wall ends get a post cap.
 */
export const APARTMENT_WALLS: readonly WallLine[] = [
  { axis: 'horizontal', at: 224, from: -6, to: 606, thickness: 12 },
  { axis: 'horizontal', at: 704, from: -6, to: 606, thickness: 12 },
  { axis: 'vertical', at: -6, from: 224, to: 704, thickness: 12 },
  { axis: 'vertical', at: 606, from: 224, to: 704, thickness: 12 },
  { axis: 'vertical', at: 152, from: 224, to: 704, thickness: 8 },
  { axis: 'vertical', at: 456, from: 224, to: 704, thickness: 8 },
  { axis: 'horizontal', at: 464, from: 0, to: 152, thickness: 8 },
  { axis: 'horizontal', at: 464, from: 456, to: 600, thickness: 8 },
]

/**
 * The edge of the upper deck above the concrete deck (cut by two stairs), the upper deck's two
 * sides, and the porch's sides and front (cut by its stairs). The thickness is the drawn rail's
 * (`railing-v` is 16 wide, `railing-h` 18 high).
 */
export const APARTMENT_RAILINGS: readonly WallLine[] = [
  { axis: 'horizontal', at: 112, from: 0, to: 600, thickness: 18 },
  { axis: 'vertical', at: 8, from: 112, to: 224, thickness: 16 },
  { axis: 'vertical', at: 592, from: 112, to: 224, thickness: 16 },
  { axis: 'vertical', at: 192, from: 704, to: 800, thickness: 16 },
  { axis: 'vertical', at: 416, from: 704, to: 800, thickness: 16 },
  { axis: 'horizontal', at: 791, from: 192, to: 416, thickness: 18 },
]

/**
 * Openings, mostly 100 wide. With the posts on both sides a doorway leaves 90 units clear
 * (interior post caps are 10 wide): plenty for the largest troll (radius 26). The stairs sit in
 * the gaps of the railings, which have no posts.
 */
export const APARTMENT_OPENINGS: readonly Opening[] = [
  { axis: 'horizontal', at: 112, from: 32, to: 132, look: { kind: 'stairs', down: -1 } },
  { axis: 'horizontal', at: 112, from: 468, to: 568, look: { kind: 'stairs', down: -1 } },
  { axis: 'horizontal', at: 224, from: 270, to: 370, look: { kind: 'open' } },
  { axis: 'vertical', at: 152, from: 356, to: 456, look: { kind: 'open' } },
  { axis: 'vertical', at: 456, from: 332, to: 432, look: { kind: 'open' } },
  { axis: 'horizontal', at: 464, from: 26, to: 126, look: { kind: 'open' } },
  { axis: 'vertical', at: 152, from: 560, to: 660, look: { kind: 'open' } },
  { axis: 'vertical', at: 456, from: 576, to: 676, look: { kind: 'open' } },
  { axis: 'horizontal', at: 704, from: 254, to: 354, look: { kind: 'open' } },
  { axis: 'horizontal', at: 791, from: 254, to: 354, look: { kind: 'stairs', down: 1 } },
]

export const APARTMENT_HOUSE: HouseLayout = {
  walls: APARTMENT_WALLS,
  railings: APARTMENT_RAILINGS,
  openings: APARTMENT_OPENINGS,
}
