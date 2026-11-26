# R1: AI-drawn pixel art

Checked 2026-11-26. Brief check only. Items marked **unverified** were not confirmed from an official source.

## 1. Tools and approaches found

**(a) AI coding assistant writes sprites as code or data**
- Pixel grids as string arrays or palette-index arrays in TypeScript, rendered to an offscreen canvas at start-up (`ImageData` or `fillRect`), cached as `ImageBitmap` or `HTMLCanvasElement`.
- Procedural Canvas 2D drawing (rects, arcs) with per-frame parameters (leg offset, whip angle, bob). Good for boxy shapes.
- SVG rasterised to canvas. Works, but it is not pixel art. Pixel grids are better.
- No external tool or link needed. This is how the assistant writes code anyway.

**(b) Dedicated AI pixel art tools**
- PixelLab: https://www.pixellab.ai. Web editor plus an Aseprite extension. It offers reference-based, style-consistent generation, skeleton animation, text-to-animation, an API, and an MCP server (`api.pixellab.ai/mcp`) usable from Claude Code.
- Retro Diffusion: https://astropulse.itch.io/retrodiffusion (Aseprite extension, runs locally) and https://www.retrodiffusion.ai (cloud website and API). The website turns one still into a looping 4-16 frame animation (walk, idle, attack) with transparent background and sheet export. The extension cannot animate (per a developer comment on itch.io).
- Others, known only from roundups and not checked: Sprite AI, Ludo.ai (https://ludo.ai/compare/best-ai-sprite-generators), Sprite Fusion (pixel art generator announced as in progress: https://phaser.io/news/2026/08/sprite-fusion-tilemap-editor-phaser), PixelForgeAI (https://textarcade.itch.io/pixelforgeai), a local pixelai extension for Aseprite (https://red335.itch.io/pixelai-local-ai-directly-in-aseprite). Adobe Firefly is a general image generator, not a sprite tool.

## 2. Licence, commercial use, ownership, cost

| Tool | Cost | Output ownership and commercial use |
|---|---|---|
| Code-drawn (a) | Free | Ours, no third-party terms. Check the assistant's own terms once. |
| Retro Diffusion cloud | Pay as you go, $0.50 free balance, top-ups from $5. Image $0.05-$0.18, animation about $0.10-$0.25 | The site says you "own your outputs" and may use them commercially (official page). |
| Retro Diffusion Aseprite extension | One-off $65 (Lite $20) | A developer comment says you own the images. The licence text was not read (**unverified**). |
| PixelLab | Free tier plus subscriptions. Roundups say about $9-$50/month. Others say Tier 1 is $12. | **Unverified.** The pricing page did not load and the terms URL returned 404. |
| Ludo.ai and others | Roundup says from $8/month | Roundup says commercial use is allowed. **Unverified.** Free generations are reportedly public. |

Open legal question for all generators: the copyright status of AI output varies by jurisdiction, and it is not settled by the vendor's terms alone. Placeholder art lowers the stakes.

## 3. Viability for the prototype

- **(a) Code-drawn: yes.** A boxy orange mascot, desks, monitors and a server are simple shapes. The Maestro (bald head, whip) is doable at 48x48 as a few frames of a hand-built grid. Frame consistency is good because frames are built from one shared palette and one base shape, with parameterised offsets. Weak spot: expressiveness. The result is functional placeholder art.
- **(b) Dedicated tools: partly.** Retro Diffusion animation and PixelLab skeleton animation target exactly idle/walk/attack. Consistency across frames is better than with general image generators but is still not guaranteed. Expect manual clean-up in Aseprite or Piskel, an exact 48x48 size and palette check, and a re-roll for bad frames. They fit better for a later style test than for the first playable. The style is also undecided, so paying to generate art now risks throwaway work.
- General image generators (see ART_AUDIO.md): no for sprites, poor frame consistency. Fine for concepts.

## 4. Integration effort with plain Canvas 2D + TypeScript

- Code-drawn: low. One `sprites.ts` module that builds offscreen canvases and a small `drawSprite(name, frame)` helper. No new dependency.
- Generated PNG spritesheets: low. Load an `Image`, `drawImage` with source rects, set `ctx.imageSmoothingEnabled = false`, and use integer scaling. Needs a small JSON for frame size and counts. The project must record each asset's licence and source. Do not commit generated assets until the licence has been checked.
- API or MCP use from the dev machine is optional and not part of the game runtime.

## 5. Recommendation

1. For the first playable use **code-drawn placeholders (approach a)**, as planned in ART_AUDIO.md. It is free, consistent and has no licence risk.
2. Keep the sprite module data-driven (name, frame size, frames) so a PNG spritesheet can replace a procedural sprite later without changing game code.
3. After the style decision, run a small paid trial of Retro Diffusion cloud (the $5 minimum top-up) and PixelLab (free tier) on Maestro and one Clod. Judge frame consistency and the clean-up time. Read the actual terms before using any output in the repo.
4. Dependency candidates: none required. Optional dev-only tooling later: `aseprite` or `piskel` as external apps, and `sharp` (npm) if a build script is needed to pack or validate spritesheets.

## 6. What could not be verified

- PixelLab pricing, plans and terms (official pricing page did not render and the terms URL returned 404). Figures come from AlternativeTo and G2 listings.
- Retro Diffusion extension licence text. Ownership claim for it comes from a comment only.
- Ludo.ai, Sprite AI, Sprite Fusion and PixelForgeAI terms and prices. These come from vendor-adjacent roundups.
- Real frame-to-frame consistency for our characters. No generation was run and no assets were downloaded.
- Jurisdiction-specific copyright status of AI output.
