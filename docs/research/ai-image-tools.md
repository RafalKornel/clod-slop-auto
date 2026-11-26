# R4: AI image generation tools (research, 2026-11-26)

Method: a brief web search only. Most sources were vendor blogs and listicles, so nearly all terms and prices below are **unverified** until read on the vendor's own page. This is not legal advice.

## 1. Tools found

| Tool | Type | Link |
|---|---|---|
| OpenAI GPT Image (gpt-image-1, 1-mini, 2.x) | Hosted + API | https://developers.openai.com/api/docs/models/gpt-image-1 |
| Google Gemini image models ("Nano Banana" / Gemini 3 Pro Image) | Hosted + API | listicle mentions only, no first-party page read (unverified) |
| Midjourney (V7 / 8.x, Omni Reference / Edit model) | Hosted, no official API found | https://docs.midjourney.com/hc/en-us/articles/36285124473997 |
| Recraft (V4 / V4.1, raster + real SVG) | Hosted + API | https://www.recraft.ai/pricing?tab=api |
| FLUX.2 family (klein 4B, klein 9B, dev) | Open weights + BFL API | https://bfl.ai/blog/flux-2 |
| Stable Diffusion 3.5 / SDXL (with LoRA ecosystem) | Open weights | https://stability.ai/license |
| PixelLab (pixel art, REST API + Python SDK) | Hosted + API | https://www.pixellab.ai/llms.txt |
| Retro Diffusion (pixel art, Aseprite extension, web, API) | Local tool + hosted API | https://astropulse.itch.io/retrodiffusion |

## 2. Licence, commercial terms, content policy, cost

- **OpenAI GPT Image**: pay per use, token-based. Rough figures: gpt-image-1 about $0.02 / $0.07 / $0.19 per square image (low/medium/high), per OpenAI's launch announcement; a third-party blog gives different numbers for gpt-image-2. Ownership and commercial terms: not read (unverified). Strict content policy that tends to refuse real people and living-artist styles; good for our no-real-people rule, but may be touchy on a "whip" or parody prompt (unverified).
- **Gemini**: terms differ per product (app, Flow, API, enterprise) according to a guide; not verified. Likely has similar safety filters.
- **Midjourney**: subscription. Secondary sources say paid users own output, and companies above $1M revenue need Pro/Mega; images are public unless Stealth Mode (paid). Not confirmed against its ToS. Weak fit for a scripted pipeline (no official API found).
- **Recraft**: free-plan output reportedly owned by Recraft, public, and not licensed for commercial use. Paid plans keep full ownership and commercial rights. API: V4.1 Vector about $0.08/image, Pro Vector about $0.30, background removal about $0.01. API-specific terms are in its Developer Terms (not read).
- **FLUX.2 klein 4B**: Apache 2.0 (several sources), so free commercial use of weights and output. **klein 9B and dev**: FLUX Non-Commercial licence; whether outputs may be used commercially is disputed across sources and not resolved. One article describes a "FLUX 3 Klein" under a Kommunity licence free below $5M revenue; unreconciled. BFL's hosted API terms not read. Local models have no built-in content policy, so our "original characters only" rule needs to be enforced by us (prompt review).
- **Stable Diffusion**: SD 3/3.5 Community Licence is free below $1M annual revenue, Enterprise above that. SDXL reportedly uses CreativeML Open RAIL-M without a revenue limit (secondary source, unverified). Free to run locally apart from GPU. Open RAIL licences carry use restrictions.
- **PixelLab**: reported about $12/month; Retro Diffusion about $20 one-time (Lite) or $65+ for the Aseprite tool. Both figures are from a secondary guide. Commercial wording not found; a buyer on itch.io asked for it to be stated explicitly. Both are niche vendors, so content policy is unknown.
- **Policy helper summary**: hosted big-lab tools (OpenAI, Gemini, probably Midjourney) filter real people and brands on their side; open-weight and niche pixel tools do not. We should still never prompt with names, films or brands in any tool.

## 3. Viability for this prototype

| Need | Verdict | Notes |
|---|---|---|
| Concept art, title screen, fake "screenshots" | **Yes** | Any hosted model. Fake city-game screenshots are the easiest use: no consistency needed, just style stepping from crude to polished. |
| Larger dialogue portraits | **Yes, partly** | Consistency is needed per character. Reference-image editing (GPT Image, Gemini, Midjourney Omni/Edit, FLUX.2 multi-reference) works for 4 to 6 characters. Check each result by eye. |
| Transparent backgrounds | **Partly** | OpenAI docs say `background: "transparent"` exists but the reference lists gpt-image-2 as unsupported (a blog disagrees). Recraft support unclear. Fallback: generate on a flat colour and remove the background (Recraft's remover, or a local tool). |
| Pixel-art sprites (48x48, 4 directions, animation) | **Partly / mostly no from general models** | General models fake pixel art (off-grid, inconsistent palette). Dedicated PixelLab / Retro Diffusion are built for this, with palette and directional output, but quality and licence are unverified. Expect hand cleanup in Aseprite-like tools. |
| Fine-tuning for consistency | **Partly** | LoRA on SDXL/SD3.5/FLUX is the strongest consistency option but needs a local GPU (not confirmed available) and a training set we first have to create. Overkill for the prototype. |

## 4. Integration effort

Generate (hosted UI or a small script calling an API with a key; no repo dependency required) → save to a scratch folder outside `src/` → clean up (remove background, downscale with nearest-neighbour, quantise to the shared palette, fix stray pixels; manually in a pixel editor) → commit as a PNG in `public/` or `src/assets` with a short provenance note (tool, date, model, prompt without brands). Portraits and screenshots: low effort (minutes each). Sprites: medium to high, 30+ minutes per animated character with hand fixes. Keep prompts and tool/version in a log, since terms and ownership depend on the plan used.

## 5. Recommendation

1. Use a hosted general model for concept art, portraits, title screen and fake screenshots. Prefer OpenAI GPT Image or Gemini for reference-based consistency and built-in real-person/brand filtering. Use a paid plan; never the free tier of a service whose free output is not licensed for commercial use.
2. For pixel sprites, trial PixelLab (or Retro Diffusion) on one character (the Maestro walk cycle) before committing; confirm its commercial licence in writing first. Otherwise hand-draw or use basic shapes as placeholders, as ART_AUDIO.md already plans.
3. Local FLUX.2 klein 4B (Apache 2.0) is the open-weight fallback if a GPU exists. Skip LoRA training for now.
4. Do not integrate any SDK into the game; use scripts or web UIs offline. **Dependency candidates (not installed):** none required. If scripting is wanted later, the official `openai` npm package (GPT Image API) or `sharp` for resize/background cleanup; both only for an offline asset script, and both need a separate decision.

## 6. Could not be verified

- First-party terms of use, ownership and indemnity for OpenAI, Google, Midjourney, Recraft, BFL API, PixelLab and Retro Diffusion (only secondary summaries seen).
- Current model names and whether Gemini and gpt-image-2 support transparent output; current prices (sources conflict).
- Whether Midjourney Omni Reference still exists in V8.x or was replaced by the Edit model; whether Midjourney has an API.
- FLUX.2 9B/dev output rights; the "FLUX 3 Klein" licence report.
- SDXL licence revenue cap; quality of pixel-art output from PixelLab and Retro Diffusion for 4-direction 48x48 sprites; whether a local GPU is available.
- No images were generated or tested; all viability judgements come from documentation and articles, not from trials.
