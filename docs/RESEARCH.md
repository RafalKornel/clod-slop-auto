# Research summary: assets, tools and dependencies

> Task R7, 2026-11-26. Merges the six brief reports in `docs/research/`. Each report has links and details; this page has the conclusions.
> All research was brief. Most licence terms and prices come from secondary sources and must be checked on the vendor's own page before any asset enters the repo. This is not legal advice.

## Bottom line

**The first playable needs no new dependencies.** Plain Canvas 2D for visuals and plain Web Audio for sound cover everything. Packages and paid tools are optional, and most belong after the art style decision.

## Verdicts by topic

| # | Topic | For the first playable | Later | Report |
|---|---|---|---|---|
| R1 | AI-drawn pixel art | **Yes, as code**: Claude writes sprites as pixel grids or Canvas shapes | Dedicated tools (Retro Diffusion, PixelLab) are only partly viable: frames still need hand clean-up, and PixelLab terms are unknown | `ai-pixel-art.md` |
| R2 | Placeholders and basic shapes | **Yes**: procedural shapes, optional tiny pixel grids, hand-written juice (shake, flash, particles, squash) | Same structure takes real art | `placeholders.md` |
| R3 | CC0 asset packs | **Not needed** | Kenney packs (CC0) for floors, walls, furniture, UI and fonts. No CC0 top-down office pack exists; computers and servers must be drawn by us | `cc0-packs.md` |
| R4 | AI image tools | **Not needed** | Yes for concept art, portraits, title screen and the fake monitor screenshots. Poor for sprites. Use a paid plan; free tiers often forbid commercial use | `ai-image-tools.md` |
| R5 | Generated sound effects | **Yes**: a small synth module on raw Web Audio covers all seven effects. Design by ear in the ZzFX or ChipTone web designers | Hand-written look-ahead scheduler for the drumming | `generated-sfx.md` |
| R6 | Recordings | **Optional**: a few CC0 clips from Freesound or Pixabay (keyboard, siren) | Record our own voice barks; author our own drum stems | `recordings.md` |

## Follow-up research with verified sources (R8, R9)

These two reports checked licences and terms on the vendors' own pages and supersede R1 and R3 where they differ.

**R8, free assets** (`free-assets.md`, about 25 items verified on primary pages)
- **Art:** the Kenney 16×16 route, all CC0 (Roguelike Indoors, Top-down Shooter, Pixel UI, UI Pixel Adventure).
  - **2dPig Pixel Office** (CC0) adds office props and workers. Its tile grid isn't stated, so its scale needs testing against Kenney.
  - **Masalimov Ilnur's Pixel Office** is a paid fallback at USD 5: 32×32, commercial use and modification allowed, no redistribution.
- **Fonts:** Pixelify Sans, Silkscreen, Press Start 2P and VT323, all SIL OFL 1.1. Self-host them with their `OFL.txt` files.
- **Audio:** Kenney Interface and Impact Sounds (CC0), selected Freesound CC0 sounds (typing, whip, stamp), and Sonniss for crowd and sirens.
- **We make ourselves:**
  - server rack, coffee machine and a distinct door
  - all original characters and portraits
  - motivation bar art
  - crowd chatter, door sounds and jingles
- **Unverified:** the OpenGameArt office packs (blocked), Freesound sirens, and Kenney tile sizes (the zip must be opened).

**R9, pixel art tools** (`pixel-art-tools.md`, 4 vendor terms or FAQ pages verified)
- **PixelLab:** its terms confirm we own the output and can use it commercially. It doesn't train on our output. Pricing is still unverified, because the page loads only with JavaScript.
- **Retro Diffusion cloud:** its FAQ claims we own the output. Free-tier output is public, and the API keeps outputs for 24 hours. The full terms page couldn't be read.
- **Aseprite:** commercial use is fine. Recommended for clean-up, exporting a spritesheet plus JSON through its command line.
- **Trial, after the style decision:** PixelLab first, Retro Diffusion second.
  - Generate the Maestro at 48×48 in 4 directions with idle, walk and whip, plus one Clod, using a shared 16-colour Lospec palette.
  - Success means frames consistent enough to need only light clean-up.
- **Open:** real frame consistency is unproven; only our own trial will answer it.

## Technology plan

| Area | First playable | Later, if needed |
|---|---|---|
| Rendering | Canvas 2D, procedural placeholder sprites, offscreen canvas cache | PNG spritesheets through the same sprite registry |
| Sprites | Game logic uses sprite IDs only. A registry in `rendering/` maps IDs to drawers. Unknown ID draws a magenta box | Swap drawers for spritesheet frames |
| Sound | Own synth in `audio/` on Web Audio, created on first click | Pre-rendered CC0 or self-recorded files via `decodeAudioData`; look-ahead scheduler for drums |
| Fonts | System or canvas default | Kenney pixel font (CC0, verify per font) |
| Maps | Hard-coded office layout in code | Tiled editor plus our own JSON loader, if maps grow |

## Dependency candidates

The user decides and installs. None is required now.

| Package | Licence | Purpose | Verdict |
|---|---|---|---|
| `zzfx` | MIT, about 1 KB | Tiny sfxr-style synth | Optional. Saves a little work; our own synth does the same with no dependency |
| `howler` | MIT, about 7 KB | Audio playback wrapper | Skip. Web Audio covers it |
| `tone` | MIT, large | Music scheduling | Skip. Reconsider only if the drumming gets complicated |
| `sharp` | Apache 2.0 | Offline sprite packing or image cleanup script | Later, dev-only, only if we build an asset pipeline |
| `openai` | Apache 2.0 | Offline image-generation script | Later, dev-only, optional. Web UIs work without it |

**External tools (not packages):** Aseprite (paid) or LibreSprite/Piskel (free) for sprite editing, Tiled for maps, Audacity or ocenaudio for audio, ChipTone and the ZzFX designer for sound design, BeepBox for loops. Strudel is AGPL: fine for sketching, never ship it.

## Decisions this raises

1. **Character size.** Kenney's pixel packs are 16×16. Our plan of 48×48 characters on 32×32 tiles only mixes cleanly with them at 3× scale. If we ever use Kenney art, 32×32 characters (2× scale) are simpler. Not urgent for placeholders.
2. **`zzfx` or our own synth.** Own synth is the default.
3. **Licence bookkeeping.** Create `CREDITS.md` with the first imported asset. Avoid CC-BY-NC and GPL assets. Do not commit raw Sonniss files to a public repo.
4. **Voice barks.** Record our own original lines. AI voices only with confirmed terms and a designed voice, never a clone or imitation.

## Verify before use

- Licence of every specific asset, on its own page (OpenGameArt blocked automated access; Kenney per-pack pages).
- PixelLab and Retro Diffusion terms and output quality, with a small trial after the style decision.
- Image generator terms on the plan we would actually pay for.
- Ogg Opus support in Safari, if we target it (MP3 is the safe fallback).
