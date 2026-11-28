# Style guide: "Vice sunset" (ticket #28 experiment)

Status: experiment, 2026-11-27. Branch `art-style-28`.

## The look in one line

The colours of a Miami-style sunset poster (dusk purple, hot pink, peach, teal, warm wood) drawn
as flat, top-down 32x32 pixel art with thick dark outlines and chunky furniture shapes, like
top-down 80s action games.

**Evoke, don't copy.** No logos, brand names, real people, game titles or lettering from any
existing game. Parody names only (the NPC is "Jayson"). See `ART_AUDIO.md` section 1.

## Camera and shapes

- **Furniture, floors, walls: straight top-down** (bird's-eye). We see the top of a sofa: seat
  cushions, back rest as a thick band on one side, arm rests as bands on the ends.
- Give each object a **2 px darker "front lip"** on its bottom edge (the side facing the
  camera's bottom of the screen), so it reads as having height. This is the main depth trick.
- **Light from the top-left**: highlights on top and left edges, shade on bottom and right.
- **Characters: 3/4 top-down** (we see the top of the head and the face), like the existing
  sprites, so faces read at small size.
- **Outlines**: 1 px of ink `O` around every object and character. Inner details use a darker
  shade of the fill, not `O`.
- Shapes are **chunky and readable**: no single stray pixels, no dithering noise except on
  deliberate textures (carpet, concrete, sand). Prefer 2 px details over 1 px.
- Leave transparent pixels around objects that are not full tiles. Do not paint floor under
  furniture; the floor tile is drawn separately underneath.
- **Do not paint drop shadows.** The renderer draws each piece's silhouette 2 px right and 3 px
  down in ink at 30 % (`src/rendering/drop-shadow.ts`), and an ellipse under every character.
- **Shading ramps**: each material uses 3-4 steps from the palette (highlight, base, shade, dark),
  e.g. wood `k H h W`, teal `A a T t`, pink `P p M m`, purple `v Q q o`, skin `S i I j`.
  Shading follows the light, not the outline (no pillow shading).
- Floors are background: lower contrast than furniture and characters, so those pop.

## Sizes

- **Tile = 32x32 pixels = 32 world units.** One sprite pixel = one world unit at scale 1.
- Floor and wall tiles are exactly 32x32 and must tile seamlessly (left edge continues from the
  right edge, top from bottom).
- Furniture is a multiple of 32 where it fills tiles: sofa 64x32, bed 64x64 (or 48x64), rug
  64x48, kitchen counter 32x32 segments, fridge 32x32, plant 32x32, lamp 32x32 (mostly
  transparent). Keep widths and heights multiples of 16 where possible.
- Characters: 32x32 frame, figure about 26-30 px tall, feet on row 30-31.

## Palette

Use `src/assets/art/art-palette.ts` (`ART_PALETTE`). Each key is one character. Reuse these
keys; add at most 3 extra colours per file, and say why in a comment.

| Group | Keys | Use |
|---|---|---|
| Ink | `O` `o` | outlines, darkest shadows |
| Dusk purple | `q` `Q` `v` | shadows, rugs, sofa fabric, night |
| Sunset pink | `m` `M` `p` `P` | neon, cushions, accents |
| Orange / sun | `r` `R` `n` `N` `y` `Y` | lamps, sunset, warm accents |
| Teal / aqua | `t` `T` `a` `A` | tiles, appliances, pool, glass |
| Sky / denim | `b` `B` `s` | jeans, sky, cool accents |
| Wood | `w` `W` `h` `H` `k` | floors, deck, rattan, tables |
| Plants | `g` `G` `l` `L` | palms, potted plants, tropical prints |
| Neutrals | `c` `C` `e` `E` `F` | walls, linen, metal, concrete |
| Skin | `S` `i` `I` `j` | light to dark |
| Shadow | `z` | translucent ink for soft shadows |

Hotline-style contrast: rooms get **bold floors** (striped rug, checker tiles, warm planks) and
**dark interior walls** with a light trim, so furniture pops.

## File format (must follow, the preview tool parses it as text)

Sprites live in `src/assets/art/<group>.ts`:

```ts
import type { PixelSprite } from '../pixel-sprite'
import { ART_PALETTE } from './art-palette'

/** 64x32: three-seat sofa with a palm-leaf print, back rest on top. */
export const SOFA: PixelSprite = {
  palette: ART_PALETTE,
  rows: [
    '....OOOO....',
    // one string per row, all rows the same length, '.' is transparent
  ],
}

/** 32x32, 4 frames at 4 fps: idle breathing. */
export const JAYSON_IDLE: readonly PixelSprite[] = [
  { palette: ART_PALETTE, rows: [/* ... */] },
  { palette: ART_PALETTE, rows: [/* ... */] },
]
```

Rules: rows are single-quoted strings, no string concatenation, no `.repeat`, no helper
functions that build rows (the preview tool reads the file as text). A local palette is fine as
`const ROOM = { ...ART_PALETTE, x: '#ffffff' }` declared in the same file.

## Checking your work

```
python3 tools/sprite_preview.py src/assets/art/<file>.ts --out tmp/preview/<file> --scale 8
```

Then look at `tmp/preview/<file>/sheet.png` (and each `<NAME>.png`, `.gif` for animations) with
the Read tool. Iterate until it reads clearly at a glance. For tiles, also build a 3x3 repeat to
check seams: `magick tmp/preview/<file>/NAME.png -write mpr:t +delete -size 768x768 tile:mpr:t out.png`.

## Animation

- Idles and props: 4 frames at about 4 fps (busy props up to 8 fps). Small moves: 1 px breathing,
  a blink on one frame, a screen flicker, a fan turning. The outline stays put so the sprite does
  not jitter.
- Walks and runs: 6 frames at 7-10 fps (contact, down, passing, twice), 1 px head bob on the down
  frames, arms opposite the legs.
- Secondary motion (arms, cloth, paper, smoke) lags the body by one frame. 1 px squash and stretch
  for impacts and landings.
- Frame 0 is the rest pose: static previews show it.

## Registering sprites in the game

Sprite data files in `src/assets/art/` only export pixel grids. To make the game able to draw one:

**Static sprite** (e.g. `SOFA` in `src/assets/art/living-room.ts`):

1. In `src/assets/sprite-data.ts`, import it and add one entry to `SPRITE_DATA`:
   `sofa: SOFA,` (ids are kebab-case). That is all: the key becomes part of the `SpriteId`
   union, `SPRITE_IDS` and the sprite tests pick it up automatically, and a draw command can use
   `sprite: 'sofa'`.

**Animation** (e.g. `JAYSON_IDLE: readonly PixelSprite[]`, 2 frames at 4 fps):

1. Register each frame as a sprite in `SPRITE_DATA` with `spriteFrame` (from `./sprite-frame`):
   `'jayson-idle-0': spriteFrame(JAYSON_IDLE, 0),` `'jayson-idle-1': spriteFrame(JAYSON_IDLE, 1),`
2. In `src/assets/animations.ts`, add an entry to `ANIMATION_DATA`:
   `'jayson-idle': { frames: ['jayson-idle-0', 'jayson-idle-1'], fps: 4 },`
3. Where the draw command is built (in `src/rendering/`), pick the frame with
   `animationFrame(ANIMATIONS['jayson-idle'], timeSeconds, phaseSeconds)`; it returns the
   `SpriteId` to put in the `sprite` command. Give each copy a different phase so copies do not
   move in step.

Tests in `src/assets/sprites.test.ts` check every sprite (valid grid, known palette keys) and every
animation (positive fps, all frames the same size). Each sprite is rendered once into an
offscreen canvas and drawn with one `drawImage` per sprite per frame, so many tiles and props are cheap.
