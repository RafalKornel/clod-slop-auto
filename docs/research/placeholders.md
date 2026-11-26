# R2: Placeholders and basic shapes

Date: 2026-11-26. Desk research from prior knowledge only; no live web checks were made, so links and licence terms are marked unverified.

## Approaches or tools found

| # | Approach | Notes |
|---|---|---|
| 1 | Canvas 2D primitives (`fillRect`, `arc`, `roundRect`, `fillText`) | Draw each entity directly each frame. Ref: MDN Canvas API (https://developer.mozilla.org/docs/Web/API/Canvas_API). |
| 2 | Procedural characters from shapes | Function per character: body rect, head circle, a few identifying features. Maestro: shiny bald head (circle + white highlight arc), heavy brow lines, red face tint, black torso, whip as a quadratic curve. Clod: orange box, two dot eyes, stubby legs, motivation bar above (a plain rect pair). Troll: hoodie colour, dark face, speech-bubble glyph. |
| 3 | Pixel grids defined in code | Small string arrays (e.g. 16x16, one char per palette colour) rendered once into an `OffscreenCanvas`, then drawn with `drawImage` and `imageSmoothingEnabled = false`. Gives the pixel-art look of the planned style with no files. |
| 4 | SVG to image | Inline SVG string, `new Image()` with a `data:` URL (or `createImageBitmap`), drawn like any sprite. Crisp at any size; good for desks/monitors. |
| 5 | Text/emoji glyphs via `fillText` | Quick (monitor, server, troll, whip). Emoji render differently per OS and fonts are not controlled; emoji artwork has its own licensing; weak for characters. |
| 6 | Free placeholder generators and packs | Kenney.nl asset packs (CC0, https://kenney.nl/assets, unverified current terms); OpenGameArt (per-asset licences, check each: https://opengameart.org); itch.io free assets (per-asset licences); Piskel (https://www.piskelapp.com) and Aseprite (paid, source-available) for drawing our own; Tiled for maps. The project brief also lists AI-drawn placeholders (see ART_AUDIO.md). |
| 7 | Juice without libraries | Squash and stretch: scale in `ctx.scale` around the sprite's feet, driven by a decaying spring or `1 + a*sin(...)`. Screen shake: translate by a random offset times a decaying "trauma" value. Hit flash: draw the sprite then a white `source-atop` overlay on an offscreen canvas, or swap to a pre-tinted copy for ~80 ms. Particles: array of {x,y,vx,vy,life} updated in the loop (about 30 lines). Floating text and tweens: small easing functions. |
| 8 | Sprite-sheet / asset registry pattern | Sprites requested by string ID through one lookup (below). |

## Licence and cost

- Canvas API, procedural shapes, pixel grids, SVG written by us, juice code: our own original work, no cost, no licence issue.
- Emoji: font-dependent; avoid shipping as final art. Unverified.
- Kenney: CC0 (unverified for today). OpenGameArt and itch.io: mixed (CC0, CC-BY, CC-BY-SA, GPL); attribution or share-alike may apply. Check each asset before use.
- Aseprite is paid; Piskel is free (unverified licence).
- Keep every character original (no likenesses, film frames or logos), per ART_AUDIO.md.

## Viability for the prototype

| Approach | Viable? | Why |
|---|---|---|
| Canvas primitives | Yes | Zero setup; enough for desks, monitors, server, bars, floor. |
| Procedural shape characters | Yes | Bald head + red face + whip, and orange boxes, are recognisable at 48x48 from above; matches "evoke, don't copy". |
| Code-defined pixel grids | Yes | Small effort, looks like the intended pixel style, trivially replaceable. Painful to edit beyond ~16x16. |
| SVG to image | Partly | Fine for props; async loading adds ceremony; limited gain over primitives. |
| Emoji/text glyphs | Partly | Fine for icons/debug (bubbles, status icons); not for characters. |
| External free packs | Partly | Quick but style will not match our originals; licence bookkeeping. Not needed for the first playable. |
| Juice techniques | Yes | All plain maths; no dependencies. |

## Effort to integrate with a plain Canvas 2D TypeScript project

- Primitives and procedural drawing: hours; lives entirely in `rendering/`.
- Pixel-grid sprite bakery: about half a day (palette map, string parser, `OffscreenCanvas` cache).
- SVG loader: about an hour, but async.
- Juice (shake, flash, particles, squash): roughly half a day total.
- No dependencies needed. Optional candidates only if wanted later: `vitest` (already likely in use, unverified) for testing the registry; no runtime library is recommended.

## Recommendation

Use procedural Canvas shapes for the first playable, with a few characters as tiny code-defined pixel grids if the pixel look is wanted early. Skip external generators and SVG for now. Add juice helpers (shake, flash, particles, squash) in `rendering/`.

Suggested swap-later structure (all in `rendering/`, game logic only knows IDs):

```ts
// ids live in core (strings), e.g. "maestro.whip", "clod.typing", "prop.desk"
interface SpriteDef { w: number; h: number; anchor: {x: number; y: number};
  frames: number; draw(ctx: CanvasRenderingContext2D, frame: number, t: number): void }
interface SpriteRegistry { get(id: SpriteId): SpriteDef }
```

- Core state exposes `spriteId`, `animation`, `facing`, and `frame` hints; it never imports drawing code.
- Registry maps ID to a `SpriteDef`. Placeholder defs implement `draw` with shapes; real art defs wrap an image/atlas rect behind the same interface.
- Bake placeholders into an offscreen cache at load, so the renderer calls `drawImage` identically for both kinds, and swapping a def (or loading `public/assets/atlas.json` over it) changes nothing else.
- Fallback: unknown ID draws a magenta box with the ID text, so missing art is visible, not a crash.
- Juice is applied by the renderer as a transform/filter layer from events (hit, whip), independent of the sprite source.

## What could not be verified

- All external links and current licence terms (Kenney, OpenGameArt, itch.io, Piskel, Aseprite): not checked online. Unverified.
- Browser support details for `OffscreenCanvas`, `roundRect` and `createImageBitmap` in the project's target browsers: assumed modern evergreen. Unverified.
- Which devDependencies are already in package.json: not inspected.
- Readability of the 48x48 Maestro at gameplay zoom: needs a hands-on test.
