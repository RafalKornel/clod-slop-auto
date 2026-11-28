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
 * Pieces keep clear of the desks of every level, the openings, the entrances and the fixed
 * objects (TV, Jayson, drum kit). See docs/art/APARTMENT_PLAN.md.
 */
export const FURNITURE: readonly Placement[] = [
  // Main room: the TV corner top left (sofa below the table below the TV), the aquarium on the
  // right wall between the kitchen and toilet openings.
  { layer: 'rug', look: { kind: 'still', sprite: 'rug-stripes' }, x: 162, y: 262 },
  { layer: 'rug', look: { kind: 'still', sprite: 'rug-round' }, x: 272, y: 548 },
  { layer: 'furniture', look: { kind: 'still', sprite: 'coffee-table' }, x: 178, y: 280 },
  { layer: 'furniture', look: { kind: 'still', sprite: 'sofa-back' }, x: 162, y: 320 },
  { layer: 'furniture', look: { kind: 'still', sprite: 'aquarium' }, x: 420, y: 472 },
  { layer: 'furniture', look: { kind: 'still', sprite: 'bookshelf' }, x: 156, y: 480 },
  { layer: 'furniture', look: { kind: 'still', sprite: 'potted-palm' }, x: 156, y: 668 },
  { layer: 'furniture', look: { kind: 'still', sprite: 'potted-palm' }, x: 392, y: 668 },
  // Main room clutter.
  { layer: 'furniture', look: { kind: 'still', sprite: 'game-console' }, x: 232, y: 272 },
  { layer: 'furniture', look: { kind: 'still', sprite: 'guitar' }, x: 346, y: 290 },
  { layer: 'furniture', look: { kind: 'still', sprite: 'beer-cans' }, x: 220, y: 360 },
  { layer: 'furniture', look: { kind: 'still', sprite: 'beanbag' }, x: 200, y: 420 },
  { layer: 'furniture', look: { kind: 'still', sprite: 'pizza-boxes' }, x: 368, y: 440 },
  { layer: 'furniture', look: { kind: 'still', sprite: 'sneakers' }, x: 340, y: 640 },
  { layer: 'furniture', look: { kind: 'animated', animation: 'fan-standing' }, x: 384, y: 540 },
  // Kitchen: counters along the top wall, the microwave on the first one.
  { layer: 'furniture', look: { kind: 'still', sprite: 'fridge' }, x: 460, y: 228 },
  { layer: 'furniture', look: { kind: 'still', sprite: 'counter' }, x: 492, y: 228 },
  { layer: 'furniture', look: { kind: 'still', sprite: 'sink-counter' }, x: 524, y: 228 },
  { layer: 'furniture', look: { kind: 'still', sprite: 'stove' }, x: 556, y: 228 },
  { layer: 'furniture', look: { kind: 'still', sprite: 'microwave' }, x: 492, y: 228 },
  { layer: 'furniture', look: { kind: 'still', sprite: 'dining-table' }, x: 520, y: 392 },
  { layer: 'furniture', look: { kind: 'still', sprite: 'trash-can' }, x: 564, y: 280 },
  // Upper deck (grill).
  { layer: 'furniture', look: { kind: 'animated', animation: 'grill' }, x: 168, y: 180 },
  { layer: 'furniture', look: { kind: 'still', sprite: 'cooler' }, x: 204, y: 184 },
  { layer: 'furniture', look: { kind: 'still', sprite: 'deck-chair' }, x: 56, y: 150 },
  { layer: 'furniture', look: { kind: 'still', sprite: 'deck-chair' }, x: 96, y: 150 },
  { layer: 'furniture', look: { kind: 'still', sprite: 'beer-cans' }, x: 128, y: 184 },
  { layer: 'furniture', look: { kind: 'still', sprite: 'potted-palm' }, x: 392, y: 184 },
  { layer: 'furniture', look: { kind: 'still', sprite: 'beach-towel' }, x: 508, y: 150 },
  { layer: 'furniture', look: { kind: 'still', sprite: 'flamingo' }, x: 552, y: 180 },
  // Concrete deck.
  { layer: 'furniture', look: { kind: 'still', sprite: 'workbench' }, x: 8, y: 4 },
  { layer: 'furniture', look: { kind: 'still', sprite: 'boxes' }, x: 76, y: 4 },
  { layer: 'furniture', look: { kind: 'still', sprite: 'oil-drum' }, x: 356, y: 4 },
  { layer: 'furniture', look: { kind: 'still', sprite: 'boat-motor' }, x: 392, y: 4 },
  { layer: 'furniture', look: { kind: 'still', sprite: 'surfboard' }, x: 560, y: 8 },
  { layer: 'furniture', look: { kind: 'animated', animation: 'washer' }, x: 520, y: 4 },
  // Server room.
  { layer: 'furniture', look: { kind: 'animated', animation: 'server-rack' }, x: 4, y: 232 },
  { layer: 'furniture', look: { kind: 'animated', animation: 'server-rack' }, x: 36, y: 232 },
  { layer: 'furniture', look: { kind: 'animated', animation: 'server-rack' }, x: 4, y: 264 },
  { layer: 'furniture', look: { kind: 'still', sprite: 'bookshelf' }, x: 80, y: 232 },
  { layer: 'furniture', look: { kind: 'still', sprite: 'chair-office' }, x: 4, y: 392 },
  // Bedroom.
  { layer: 'rug', look: { kind: 'still', sprite: 'rug-round' }, x: 44, y: 560 },
  { layer: 'furniture', look: { kind: 'still', sprite: 'dresser-tv' }, x: 4, y: 500 },
  { layer: 'furniture', look: { kind: 'still', sprite: 'laundry-pile' }, x: 4, y: 556 },
  { layer: 'furniture', look: { kind: 'still', sprite: 'bed' }, x: 4, y: 634 },
  { layer: 'furniture', look: { kind: 'still', sprite: 'wardrobe' }, x: 84, y: 666 },
  // Toilet.
  { layer: 'furniture', look: { kind: 'still', sprite: 'bath-sink' }, x: 524, y: 468 },
  { layer: 'furniture', look: { kind: 'still', sprite: 'toilet' }, x: 564, y: 468 },
  { layer: 'furniture', look: { kind: 'still', sprite: 'bathtub' }, x: 528, y: 666 },
]

/** Things on the water, outside every room. */
export const AFLOAT: readonly Placement[] = [
  { layer: 'furniture', look: { kind: 'still', sprite: 'boat' }, x: 300, y: -52 },
]

/** Top-left of the main room's ceiling fan; drawn above the characters. */
export const CEILING_FAN_SPOT: Vec2 = { x: 288, y: 384 }
