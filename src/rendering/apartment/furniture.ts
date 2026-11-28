import type { AnimationId, SpriteId } from '../../assets'
import type { Vec2 } from '../../core'

/** A still sprite, or an animation played from the frame clock. */
export type FurnitureLook =
  | { readonly kind: 'still'; readonly sprite: SpriteId }
  | { readonly kind: 'animated'; readonly animation: AnimationId }

/** A piece of furniture at its sprite size, top-left corner at `x`, `y`. Rugs lie under everything else. */
export type Placement = {
  readonly layer: 'rug' | 'furniture'
  readonly look: FurnitureLook
  readonly x: number
  readonly y: number
}

/*
 * Plain one-line entries: `tools/apartment_preview.py` reads this file as text.
 * Pieces keep clear of the desks of every level, the door gaps, the entrances and the fixed
 * objects (TV, Maestro desk, drum kit). See docs/art/APARTMENT_PLAN.md.
 */
export const FURNITURE: readonly Placement[] = [
  // Living room.
  { layer: 'rug', look: { kind: 'still', sprite: 'rug-stripes' }, x: 448, y: 56 },
  { layer: 'rug', look: { kind: 'still', sprite: 'rug-round' }, x: 288, y: 218 },
  { layer: 'furniture', look: { kind: 'still', sprite: 'terrarium' }, x: 8, y: 16 },
  { layer: 'furniture', look: { kind: 'still', sprite: 'bookshelf' }, x: 128, y: 12 },
  { layer: 'furniture', look: { kind: 'still', sprite: 'side-table-lamp' }, x: 412, y: 12 },
  { layer: 'furniture', look: { kind: 'still', sprite: 'sofa-tropical' }, x: 448, y: 12 },
  { layer: 'furniture', look: { kind: 'still', sprite: 'armchair-rattan' }, x: 576, y: 28 },
  { layer: 'furniture', look: { kind: 'still', sprite: 'coffee-table' }, x: 464, y: 72 },
  { layer: 'furniture', look: { kind: 'still', sprite: 'plant-hanging' }, x: 596, y: 220 },
  { layer: 'furniture', look: { kind: 'still', sprite: 'potted-palm' }, x: 596, y: 316 },
  { layer: 'furniture', look: { kind: 'still', sprite: 'potted-palm' }, x: 4, y: 316 },
  // Living room clutter.
  { layer: 'furniture', look: { kind: 'still', sprite: 'game-console' }, x: 280, y: 50 },
  { layer: 'furniture', look: { kind: 'still', sprite: 'guitar' }, x: 380, y: 56 },
  { layer: 'furniture', look: { kind: 'still', sprite: 'pizza-boxes' }, x: 428, y: 84 },
  { layer: 'furniture', look: { kind: 'still', sprite: 'beer-cans' }, x: 420, y: 124 },
  { layer: 'furniture', look: { kind: 'still', sprite: 'beer-cans' }, x: 500, y: 112 },
  { layer: 'furniture', look: { kind: 'still', sprite: 'beanbag' }, x: 552, y: 116 },
  { layer: 'furniture', look: { kind: 'still', sprite: 'magazines' }, x: 592, y: 76 },
  { layer: 'furniture', look: { kind: 'animated', animation: 'fan-standing' }, x: 560, y: 260 },
  { layer: 'furniture', look: { kind: 'still', sprite: 'beer-cans' }, x: 84, y: 56 },
  { layer: 'furniture', look: { kind: 'still', sprite: 'sneakers' }, x: 260, y: 300 },
  { layer: 'furniture', look: { kind: 'still', sprite: 'beach-towel' }, x: 352, y: 296 },
  // Kitchen: counters along the top wall, wall to wall (the side walls cover their open ends), the
  // microwave on the last one.
  { layer: 'furniture', look: { kind: 'still', sprite: 'fridge' }, x: 640, y: 4 },
  { layer: 'furniture', look: { kind: 'still', sprite: 'counter' }, x: 672, y: 4 },
  { layer: 'furniture', look: { kind: 'still', sprite: 'sink-counter' }, x: 704, y: 4 },
  { layer: 'furniture', look: { kind: 'still', sprite: 'stove' }, x: 736, y: 4 },
  { layer: 'furniture', look: { kind: 'still', sprite: 'counter' }, x: 768, y: 4 },
  { layer: 'furniture', look: { kind: 'still', sprite: 'microwave' }, x: 768, y: 4 },
  { layer: 'furniture', look: { kind: 'still', sprite: 'dining-table' }, x: 680, y: 252 },
  { layer: 'furniture', look: { kind: 'still', sprite: 'trash-can' }, x: 648, y: 320 },
  // Back deck.
  { layer: 'furniture', look: { kind: 'animated', animation: 'grill' }, x: 16, y: 372 },
  { layer: 'furniture', look: { kind: 'still', sprite: 'cooler' }, x: 56, y: 380 },
  { layer: 'furniture', look: { kind: 'still', sprite: 'deck-chair' }, x: 112, y: 372 },
  { layer: 'furniture', look: { kind: 'still', sprite: 'deck-chair' }, x: 152, y: 372 },
  { layer: 'furniture', look: { kind: 'still', sprite: 'flamingo' }, x: 236, y: 396 },
  { layer: 'furniture', look: { kind: 'still', sprite: 'potted-palm' }, x: 756, y: 372 },
  { layer: 'furniture', look: { kind: 'still', sprite: 'beach-towel' }, x: 424, y: 372 },
  { layer: 'furniture', look: { kind: 'still', sprite: 'beer-cans' }, x: 196, y: 380 },
  // Bedroom.
  { layer: 'furniture', look: { kind: 'still', sprite: 'laundry-pile' }, x: 900, y: 100 },
  { layer: 'furniture', look: { kind: 'still', sprite: 'magazines' }, x: 816, y: 48 },
  { layer: 'furniture', look: { kind: 'still', sprite: 'laundry-pile' }, x: 880, y: 380 },
  { layer: 'rug', look: { kind: 'still', sprite: 'rug-round' }, x: 860, y: 300 },
  { layer: 'furniture', look: { kind: 'still', sprite: 'nightstand' }, x: 852, y: 8 },
  { layer: 'furniture', look: { kind: 'still', sprite: 'bed' }, x: 888, y: 8 },
  { layer: 'furniture', look: { kind: 'still', sprite: 'dresser-tv' }, x: 812, y: 104 },
  { layer: 'furniture', look: { kind: 'still', sprite: 'wardrobe' }, x: 812, y: 404 },
  // Shed.
  { layer: 'furniture', look: { kind: 'still', sprite: 'workbench' }, x: 12, y: 466 },
  { layer: 'furniture', look: { kind: 'still', sprite: 'boxes' }, x: 92, y: 466 },
  { layer: 'furniture', look: { kind: 'still', sprite: 'boxes' }, x: 92, y: 500 },
  { layer: 'furniture', look: { kind: 'still', sprite: 'surfboard' }, x: 160, y: 464 },
  { layer: 'furniture', look: { kind: 'still', sprite: 'oil-drum' }, x: 604, y: 480 },
  { layer: 'furniture', look: { kind: 'still', sprite: 'boat-motor' }, x: 640, y: 480 },
  { layer: 'furniture', look: { kind: 'animated', animation: 'washer' }, x: 904, y: 470 },
  // Bathroom.
  { layer: 'furniture', look: { kind: 'still', sprite: 'toilet' }, x: 972, y: 8 },
  { layer: 'furniture', look: { kind: 'still', sprite: 'bath-sink' }, x: 1008, y: 8 },
  { layer: 'furniture', look: { kind: 'still', sprite: 'bathtub' }, x: 1052, y: 8 },
  // Den.
  { layer: 'furniture', look: { kind: 'animated', animation: 'server-rack' }, x: 1084, y: 216 },
  { layer: 'furniture', look: { kind: 'animated', animation: 'server-rack' }, x: 1084, y: 248 },
  { layer: 'furniture', look: { kind: 'still', sprite: 'chair-office' }, x: 1004, y: 460 },
  { layer: 'furniture', look: { kind: 'still', sprite: 'bookshelf' }, x: 1052, y: 500 },
  { layer: 'furniture', look: { kind: 'still', sprite: 'potted-palm' }, x: 968, y: 500 },
]

/** Top-left of the living-room ceiling fan, centred at (320, 200); drawn above the characters. */
export const CEILING_FAN_SPOT: Vec2 = { x: 304, y: 184 }

/** Top-left of Jayson's 32x32 sprite, beside the sofa and the rug. */
export const JAYSON_SPOT: Vec2 = { x: 552, y: 72 }
