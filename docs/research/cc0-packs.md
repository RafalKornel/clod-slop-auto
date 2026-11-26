# R3: CC0 asset packs for the office prototype

Date: 2026-11-26. Brief check only (about 25 min). "Confirmed" means I read it on the pack's own page today. Everything else is marked **unverified**.

## Short answer

No CC0 pack was found that is a true top-down **office** at 32x32. The best CC0 material is Kenney's 16x16 pixel packs, which can be scaled 2x to 32x32 with nearest-neighbour. A generic indoor set plus a few hand-drawn office props (server rack, monitors) is the realistic path. Kenney's UI pack and fonts cover the UI.

## Packs and sources

| Pack | Link | Tile size | Perspective / style | Licence (confirmed?) | Cost | Viable |
|---|---|---|---|---|---|---|
| Kenney Roguelike Indoors | https://kenney.nl/assets/roguelike-indoors | Not stated on page. 16x16 is **unverified** (from memory) | 2D pixel, tagged building/roguelike. View is not stated. Kenney's roguelike packs are normally top-down with slight front faces. **Unverified** | CC0, confirmed on page | Free | Partly: floors, walls, doors, tables, chairs, shelves. Probably no computers or server rack. |
| Kenney Tiny Town | https://kenney.nl/assets/tiny-town | 16x16, confirmed | Pixel, overworld/RPG. 130 files. Outdoor-focused, so a poor office fit | CC0, confirmed | Free | No for the office. Style-compatible filler only. |
| Kenney UI Pack: Pixel Adventure | https://kenney.nl/assets/ui-pack-pixel-adventure | Not stated | Pixel buttons, panels, sliders (tags confirmed) | CC0, confirmed | Free | Yes for bars, buttons and panels. Size and bar variants **unverified**. |
| Kenney fonts, Game Icons, Input Prompts | https://kenney.nl/assets (Kenney Fonts, Game Icons) | n/a | Pixel and clean fonts, flat icons | CC0 per Kenney's site. I did not fetch each page, so **unverified** per item | Free | Yes for fonts and icons. |
| Kenney 1-Bit Pack / Micro Roguelike | https://kenney.nl/assets/1-bit-pack , https://kenney.nl/assets/micro-roguelike | 16x16 / smaller (unverified) | Monochrome / tiny pixel | CC0 (appeared in search results; page not read) | Free | Partly. Only if the style goes minimalist. |
| OpenGameArt "indoor office appliances" | https://opengameart.org/content/indoor-office-appliances | Reported 32x32 | Unknown | Search result said CC0. **Page returned 403, not confirmed** | Free | Possibly the closest match to the office props. Must be opened by hand. |
| OpenGameArt "Office Space Tileset" | https://opengameart.org/content/office-space-tileset | Unknown | Low-pixel style | Search result said CC0. **Not confirmed (403)** | Free | Unknown |
| OpenGameArt "Pixel Art Lab / Office Tiles" | search result only | Unknown | Pixel | **CC-BY 3.0**, not CC0. Needs attribution | Free | Usable with credit, but outside the "CC0 preferred" rule. |
| itch.io "Pixel Office" (Masalimov Ilnur) | https://masalimov-ilnur.itch.io/pixel-office | 32x32, top-down tag | Pixel | **Licence not seen. Do not assume CC0** | Unknown | Check the licence. Likely custom terms. |
| itch.io CC0 tileset collection | https://itch.io/c/3621170/cc0-tilesets | Varies | Varies | Collection title says CC0. Check each asset's page | Free | A place to browse, not a pack. |

## Mixing consistency

- Kenney packs share one visual language (flat colours, 1px dark outlines, similar palettes). Mixing Indoors + UI Pixel Adventure + Kenney fonts should look coherent.
- Mixing Kenney 16x16 with OpenGameArt or itch.io 32x32 art will clash in line weight and palette. Plan on either a recolour pass to a shared palette or accept a mismatch in the prototype.
- Scaling 16 to 32 (2x integer) is clean. Characters at 48x48 would need to be a 3x scale of 16 px sprites, or drawn separately. Kenney's characters are 16 px class, so 48 is awkward. Use 32x32 or 3x scale instead.

## Integration effort (plain Canvas 2D + TypeScript)

Low. Load PNG spritesheets as `Image`, then `drawImage` with a source rectangle. Set `ctx.imageSmoothingEnabled = false` and scale by an integer. Kenney sheets often have 1px spacing between tiles, so the slice maths needs the offset (**check each sheet**). Fonts load through `@font-face` and `FontFace` (TTF). UI nine-slice panels need about 30 lines of own code. Add a `CREDITS.md` row per file, as ART_AUDIO.md section 6 requires, even though CC0 does not require attribution.

No dependency is needed. Optional candidates only:
- **Tiled** (an external editor, not an npm package) for map layout, with a small own JSON loader. Worth it only if maps grow.
- **Aseprite/LibreSprite** (external) for the missing office props.

## Recommendation (shortlist)

1. **Kenney Roguelike Indoors** (CC0 confirmed): floors, walls, doors, basic furniture. Draw or recolour the computers, monitors and server rack yourself in the same palette.
2. **Kenney UI Pack: Pixel Adventure** (CC0 confirmed): bars, buttons, panels.
3. **Kenney Fonts** (CC0 per Kenney, unverified per font): a pixel font. Note that popular alternatives like Press Start 2P are OFL, not CC0.
4. **OpenGameArt "indoor office appliances"**: only if a manual check confirms CC0 and a matching style. This is the only lead for the office props.

Avoid itch.io office packs unless their licence is confirmed in writing, since "free" there is often custom-licensed.

## Could not be verified

- OpenGameArt pages returned HTTP 403, so licence, size and perspective for the OGA items come only from search snippets.
- Kenney Roguelike Indoors tile size, spacing and whether it has computers or a server rack. The page lists none of these and I did not download the pack.
- Whether Kenney's character sprites suit 48x48.
- The exact size and variants in the UI Pixel Adventure pack.
- Per-item licence on Kenney Fonts and Game Icons pages, and on the 1-Bit and Micro Roguelike pages.
- Licence on itch.io "Pixel Office" and the 0_mem0ry office furniture pack.
- No images were viewed, so style comparisons are from descriptions and tags, not visual inspection.
