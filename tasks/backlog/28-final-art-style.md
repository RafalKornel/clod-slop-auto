# 28: Final art style

Status and dependencies: [`TODO.md`](../../TODO.md).

## Ticket

- Choose the final art style (`ART_AUDIO.md` sections 3 and 7). Placeholder art is used until then.
- Open: the style, who makes the art and any budget.

## Experiment: "Vice sunset" (branch `art-style-28`, 2026-11-27/28)

Sunset-poster colours (dusk purple, hot pink, peach, teal, warm wood) as flat top-down 32x32 pixel art
with thick ink outlines, Hotline-style chunky furniture. Everything drawn in code (TS pixel grids).

- Style, palette, file format, how to register sprites: `docs/art/STYLE_GUIDE.md`, `src/assets/art/art-palette.ts`.
- The office is now Jayson's stilt-house apartment: `docs/art/APARTMENT_PLAN.md`, code in `src/rendering/apartment/`.
  Rooms, walls and furniture are decoration only (no collision). Each office level's new desk sits in a new room;
  rooms outside the current bounds are under a dark "locked" overlay. Unlocking rooms with upgrades: later ticket.
- New 32x32 animated sprites: Maestro (idle/walk x 3 directions, angry), Clods (working, slacking, rate limited,
  fleeing, whipped), trolls, huge troll, DMCA agent, Jayson (idle, lounging; NPC, looks only), ~50 furniture and
  floor sprites (`src/assets/art/`).
- Renderer: sprites are cached as offscreen canvases (one `drawImage` each), animations via `animationFrame`,
  partial tiles via the `sprite-part` draw command.
- HUD restyled to the same palette (`src/index.css`, `src/ui/hud-styles.ts`).
- Previews (no need to run the game): `docs/art/previews/` (`apartment.png`, `mockup-level1.png`,
  `mockup-full.png`, `characters.png`). Tools: `tools/sprite_preview.py`, `tools/apartment_preview.py`,
  `tools/scene_mockup.py` (python3 + ImageMagick, dev only).
- Model comparison (same instruction to Haiku, Sonnet, Opus): `docs/art/experiments/RESULTS.md`.

Polish pass 2 (branch `art-style-v2`, 2026-11-28): no new sprites. Every sprite redrawn to one level of craft
(3-4 step shading ramps, top-left light, outline on the silhouette only, front lips). Smoother animations:
character walks 6 frames, idles 4 frames, prop loops 4 frames. Floors calmer (the wood reads as planks, the
kitchen checker is muted). Furniture casts a drop shadow from its silhouette (`src/rendering/drop-shadow.ts`,
`sprite-shadow` draw command). Wall post caps bevelled. Previews and style guide updated.

Open: user verdict on the style; `npm run check` (written without Node in the sandbox); walls have no collision;
`clod-slacking` and `jayson-lounging` are registered but unused.
