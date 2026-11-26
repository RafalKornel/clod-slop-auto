# R9: Pixel art generation and clean-up tools

Date checked: 2026-11-26. Builds on `ai-pixel-art.md` and `ai-image-tools.md`. Every claim has a URL. **Unverified** means no primary page confirmed it. Nothing was generated, downloaded or paid for. Not legal advice.

## 1. Comparison

| Tool | What it makes | Animation | Cost | Commercial use / ownership (verified?) | API / MCP | Fit for us |
|---|---|---|---|---|---|---|
| **PixelLab** https://www.pixellab.ai | Characters (4 or 8 directions), objects, top-down tilesets, rooms, UI, portraits, tiles; sizes 16-256 px, native 32x32, 48x48 etc. ([MCP docs](https://api.pixellab.ai/mcp/docs)) | Template clips (walking, idle...), skeleton, text, 4-16 frames per direction; custom body has no skeleton route ([MCP docs](https://api.pixellab.ai/mcp/docs)) | Subscription; **price unverified** (pricing page is JS only: "Loading subscription plans..." at https://www.pixellab.ai/). Third-party listings say about $12/mo | **Yes.** ToS 3.3 "You retain ownership of any content you create"; 1.3 permits "commercial and non-commercial purposes" (https://www.pixellab.ai/termsofservice, updated 2026-10-30). FAQ: commercial use yes, no training new models on output (https://www.pixellab.ai/docs/faq) | REST v2 + OpenAPI, JS and Python SDKs (MIT), hosted MCP; MCP needs a subscription ([ways to use](https://www.pixellab.ai/docs/ways-to-use-pixellab), [llms.txt](https://www.pixellab.ai/llms.txt)) | **Best fit.** Only tool that returns 4-direction character plus per-direction animation, with a spritesheet and layout JSON |
| **Retro Diffusion cloud** https://retrodiffusion.ai | Stills 12-512 px, 8-direction rotate, tilesets, palette input, transparency ([llms.txt](https://www.retrodiffusion.ai/llms.txt), [API guide](https://retrodiffusion.ai/app/guide/api)) | Advanced Animations from your own start frame (walk, idle, attack, custom), 32-256 px, 4-16 frames; legacy four_angle_walking at 48x48 (API only) | Pay as you go: $0.50 free balance, top-ups from $5, images $0.05-$0.18, animation from $0.10 (https://www.retrodiffusion.ai/) | **Partly.** FAQ: "You own your outputs and can use them in personal and commercial projects" (https://www.retrodiffusion.ai/). Full ToS did not load via fetch (title only). A search excerpt of https://retrodiffusion.ai/terms reports ownership assigned to user, no model training on output, free-tier outputs may be shown publicly, no attribution needed. **Treat as unverified until read in a browser** | REST v2 (X-RD-Token), MCP `https://mcp.retrodiffusion.ai/mcp`, examples at https://github.com/Retro-Diffusion/api-examples | **Good second.** Cheap, no subscription. Animates a start frame we supply, so the look is ours |
| Retro Diffusion Aseprite extension | Stills, palettize, neural resize, tiling; local GPU | **None** (developer: "can't handle any kind of animation, but the website can") | $65 one-off, Lite $20; status "in development", being phased out for a native editor (https://astropulse.itch.io/retrodiffusion) | **Unverified.** Licence listed only as "External"; developer comment says you own the images; EULA text not read | None | Poor: no animation, needs local GPU. Skip |
| Scenario (hosts RD models) | RD Plus, Tile, Animation | Four Angle Walking 48x48, 4x4 sheet, one reference image ([help](https://help.scenario.com/en/articles/retro-diffusion-models-the-essentials/)) | Credits, not found | **Unverified.** Terms URL returned 404; help page only warns output may resemble known characters | Yes (not read) | Redundant with RD direct |
| Ludo.ai https://www.ludo.ai/pricing | Sprites, tilesets, spritesheets | Animate Sprite via prompt, keyframes, video; New View Spritesheet | Indie $15/mo, Pro $35/mo (annual); API/MCP only on Pro+ | **Unverified.** Pricing page silent; terms fetch returned an unrelated PDF | Pro+ | Not pixel-specific; skip unless the others fail |
| Sprite AI | Not checked | - | - | **Unverified** (site refused connection) | - | Skip |
| Local SDXL "Pixel Art XL" LoRA https://huggingface.co/nerijs/pixel-art-xl | Single stills; downscale 8x with nearest neighbour | None | Free, needs GPU | CreativeML OpenRAIL-M (terms not on page). Not checked further | Diffusers | Stills only. No direction or frame control. Skip |

Note: PixelLab ToS clause 4.1 also asks users to comply with Open RAIL-M (links the CompVis licence). Its use restrictions were not read.

## 2. Consistency features seen on primary pages
- PixelLab: create a character once, then rotate and animate by `character_id`. Rotation guide says detail like hats goes wrong, errors accumulate with chained 45 degree steps, and the fixes are inpainting, mirroring symmetrical views, or a manual-edit init image ([rotating guide](https://www.pixellab.ai/docs/guides/rotating-a-character)). Skeleton and template animation exist for humanoid, animal and mannequin bodies ([MCP docs](https://api.pixellab.ai/mcp/docs)).
- Retro Diffusion: animation starts from your own image ("Your art stays on-model"); My Styles from 1-4 references; `input_palette`; `seed`; up to 9 references on Core and Pro ([guide](https://retrodiffusion.ai/app/guide), [API](https://retrodiffusion.ai/app/guide/api)).
- **Real output quality: not verified.** I found no independent hands-on review showing frame-to-frame consistency for either tool (searches returned vendor pages and roundups). Do not trust consistency claims until our own trial.

## 3. Integration
- Both can give PNG spritesheets: PixelLab spritesheet ZIP is one sheet PNG plus a layout JSON, character ZIP has frames plus `metadata.json`, and an Aseprite export endpoint exists (llms.txt, MCP docs). Retro Diffusion returns GIF by default or a PNG sheet with `return_spritesheet: true`, with `remove_bg` for transparency.
- An offline script can call either REST API with a token. Retro Diffusion keeps outputs only 24 hours, so save at once. Neither is needed at game runtime.
- Aseprite CLI turns an `.ase` into a sheet plus JSON with frame tags: `aseprite -b a.ase --list-tags --sheet s.png --data s.json --format json-array` ([CLI docs](https://www.aseprite.org/docs/cli/)). This gives us the frame metadata our Canvas loader needs. A simple custom JSON also works.
- Dependency candidates (none installed): the PixelLab JS SDK `@pixellab-code/pixellab` (MIT, https://github.com/pixellab-code/pixellab-js) only if we script generation; otherwise plain `fetch` in a Node script is enough.

## 4. Recommendation
Trial after the style decision, in this order:
1. **PixelLab** (one month of the cheapest paid tier, since MCP needs a subscription; free trial first for a smoke test).
2. **Retro Diffusion cloud** ($5 top-up), using the PixelLab idle frame or our hand-made Maestro as the start frame.

**Trial:** the Maestro (original: bald, angry, whip) at 48x48, 4 directions (west mirrored from east if needed), 6-frame walk plus idle plus a 6-frame whip. One Clod (boxy orange, typing, 32x32 or 48x48) as the second character. Fixed palette of 16 colours from Lospec shared by both. Prompts describe only our original design.

**Success criterion:** after at most 30 minutes of clean-up per character in Aseprite, (a) head, torso and whip keep the same size and palette across all 4 directions and all frames, with no more than 2 frames per animation needing manual redraw; (b) Maestro and Clod still read as the same game next to each other; (c) the sheet loads in the Canvas prototype through the Aseprite JSON with no code changes; (d) per-character cost stays under about $5 and a human can still say who is who at 48 px. If it fails, fall back to hand-drawn or code-drawn sprites.

## 5. Manual tooling for clean-up
- **Aseprite** ($19.99 minimum, https://www.aseprite.org/faq/): FAQ says sprites and assets can be used in commercial products; best CLI export, and PixelLab and RD have extensions for it. Recommended.
- **Pixelorama** (MIT, free, has CLI export and browser build, https://github.com/Orama-Interactive/Pixelorama): free alternative, and PixelLab is built into it ([ways to use](https://www.pixellab.ai/docs/ways-to-use-pixellab)).
- **LibreSprite** (GPL-2.0 fork of old Aseprite, https://github.com/LibreSprite/LibreSprite) and **Piskel** (Apache-2.0, browser, https://github.com/piskelapp/piskel): fine for quick fixes; I could not confirm Piskel's PNG sheet export or release dates.
- **Lospec palettes** (https://lospec.com/palette-list): download as PNG, GPL, PAL, ASE, HEX; filter by exact colour count. Palette licences are not stated on the list page, so prefer palettes whose page states free use, or make our own.
- **Pixel-perfect downscale / grid repair:** Retro Diffusion free Pixel Art Fixer (https://retrodiffusion.ai/tools/pixel-art-fixer); PixelLab `/unzoom`, `/correct-pixelart`, `/reduce-colors`, `/remove-background` utilities; open source `unfake` and `proper-pixel-art` on PyPI (licences not checked; read before use). The SDXL LoRA card suggests nearest-neighbour 8x downscale.

## 6. Not verified, and why
- **PixelLab prices, credits and caps:** pricing page renders only "Loading subscription plans"; `/pricing` returns 404. $12/mo "Pixel Apprentice" is from G2 and review sites, with conflicting caps (2,000 vs 3,000).
- **PixelLab free-tier public/private output:** ToS silent; FAQ says images are not stored. Free-tier privacy still not stated.
- **PixelLab content policy:** ToS only requires "lawful purposes". No list. RAIL-M restrictions not read.
- **Retro Diffusion ToS:** fetch returned the page title only, so clause text rests on a search excerpt. The guide says "Images made with free usage are public" (https://retrodiffusion.ai/app/guide), which is verified: do not use the free balance for anything unreleased. Content policy not found.
- **RD Aseprite extension licence:** not on the itch page; bundled in the zip. A $65 purchase would be needed to read it.
- **Scenario, Ludo.ai, Sprite AI terms:** pages 404, wrong document or refused connection.
- **Output quality and frame consistency:** no independent examples found for either tool; only our trial will tell.
- **Piskel, unfake, proper-pixel-art:** release dates, PNG export and licences not confirmed.
- **Jurisdiction-specific copyright of AI output:** RD's terms reportedly warn that AI output may not be copyrightable (search excerpt only). Unchanged from R1.
