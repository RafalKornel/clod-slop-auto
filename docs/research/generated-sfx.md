# Generated sound effects: research (R5)

Date: 2026-11-26. Scope: the first playable (whip crack, mascot blip, coin gain, typing, troll ping, UI click, milestone fanfare). Adaptive drumming is noted where relevant. `ART_AUDIO.md` section 5 currently says "generate with jsfxr or ZzFX"; this note checks that.

## Tools found

| Tool | Link | Kind |
|---|---|---|
| ZzFX / ZzFXM | https://github.com/KilledByAPixel/ZzFX (npm `zzfx`) | Tiny runtime sfxr-style synth, with an online designer |
| jsfxr | https://github.com/mneubrand/jsfxr | JS port of sfxr; designer at https://sfxr.me (unverified link) |
| sfxr / bfxr / ChipTone | https://sfbgames.itch.io/chiptone (ChipTone); bfxr: https://www.bfxr.net (unverified) | Desktop or web sound designers that export WAV |
| Raw Web Audio API | https://developer.mozilla.org/docs/Web/API/Web_Audio_API | Built into the browser, no library |
| Howler.js | https://github.com/goldfire/howler.js (npm `howler`) | File playback wrapper |
| Tone.js | https://github.com/Tonejs/Tone.js (npm `tone`) | Synth and transport framework |
| ElevenLabs Sound Effects | https://elevenlabs.io/sound-effects | AI text-to-SFX |
| BeepBox | https://github.com/johnnesky/beepbox (https://www.beepbox.co) | Browser chiptune editor |
| Strudel | https://codeberg.org/uzu/strudel (https://strudel.cc) | Live-coding music in the browser |

## Licence, commercial use, output ownership, cost

- **ZzFX:** MIT, free. Output ownership is not stated; it is a synth, so sounds you make are yours in practice (not legally confirmed).
- **jsfxr:** Apache 2.0, free. The README says nothing on output ownership. The original sfxr tool is widely understood to allow free use of the sounds (unverified).
- **ChipTone:** the itch.io page says sounds are CC0, free to use for any purpose including commercial. Price is "name your own price". Builds exist for HTML5, Windows and macOS; no Linux build is listed (we are on Linux, so use the HTML5 version).
- **bfxr:** terms not checked. Treat as unverified.
- **Web Audio API:** a web standard, no cost, nothing to attribute.
- **Howler.js and Tone.js:** MIT, free.
- **ElevenLabs:** the free plan (10k credits a month) is **non-commercial only**. Paid plans ($6, $22 and $99 a month per the pricing page) allow royalty-free commercial use. You may not use output to build a competing product. Other AI SFX services were not checked. Quality for tiny retro blips is unverified, and the "no real names or leaked material" rule needs an output check.
- **BeepBox:** source is MIT; the README says nothing on ownership of songs, and the site is free. Whether songs made in it can be used commercially is unverified, though the usual expectation is that they belong to the author.
- **Strudel:** **AGPL-3.0**. This applies to the code, and the default sample banks are licensed separately. Using it as an authoring tool to render loops is probably fine, but embedding it in the shipped game would pull in AGPL obligations. The page has no statement on music made with it (unverified).

## Viability for the prototype

| Option | Viable? | Why |
|---|---|---|
| ZzFX | Yes | Under 1 KB, covers whip, blips, coin, click, ping and fanfare well |
| jsfxr | Partly | Works, but is aimed at `Audio` elements and data URIs. The npm package was not confirmed. Best used as a designer, with the exported parameters pasted into our code |
| ChipTone / bfxr | Yes, as authoring tools | Export WAV, then ship files. CC0 for ChipTone |
| Raw Web Audio | Yes | All seven effects are simple (oscillator plus noise burst plus gain envelope) |
| Howler.js | No | Not needed. Web Audio already handles decoding and playback; about 7 KB gzipped per its README |
| Tone.js | No for sfx, maybe later | Large (hundreds of KB, unverified exact size). Only worth considering for the drumming system |
| ElevenLabs and other AI | Partly | Fine for real-world sounds (keyboard clatter), but costs money for commercial use, and the output is not deterministic or tweakable. Overkill for blips |
| BeepBox | Yes for later loops | Fine for a short jingle or the fanfare; export MP3 or WAV |
| Strudel | Partly | Fine for sketching drum loops offline; do not ship the library because of AGPL |

## Integration effort (TypeScript, Vite, Web Audio)

- **Runtime synthesis, no library:** write one small `sfx.ts` module (an AudioContext created on first user gesture, a shared noise buffer, helper `tone(freq, slide, dur, type, gain)` and `noise(dur, filter)`). Roughly 100-200 lines, zero bundle cost, no files to load, trivial to tweak. Good for blips, coin, click, ping, fanfare, and a whip crack (short filtered noise burst plus a fast downward pitch sweep).
- **ZzFX:** about 1 KB, ships its own `AudioContext`; types are likely missing, so we would add a small `.d.ts` (unverified). Parameters can be pasted from the designer. Slight friction: it creates its own context, so sharing a master gain or volume control with our code needs care.
- **Pre-rendered files:** export WAV or OGG from ChipTone/bfxr and decode with `decodeAudioData`. Adds asset loading and a few KB to tens of KB per sound, but gives the exact designed sound. Best for the typing clatter, where a short recorded or CC0 sample sounds better than synthesis (Freesound CC0, as `ART_AUDIO.md` already says).
- **Later, drums:** procedural drums (kick = sine with pitch drop, snare = noise plus tone, hat = high-passed noise) are easy in raw Web Audio. Precise timing needs the look-ahead scheduler pattern: a `setInterval` timer of about 25 ms schedules notes about 100 ms ahead on `AudioContext.currentTime`, never on timers. Each mascot layer is a gain node on a shared bus, with the beat clock owned by one scheduler. Tone.js Transport does this, but we can do without it.

## Recommendation

1. Build a small, dependency-free `sfx.ts` on raw Web Audio for the first playable. Design sounds by ear in the ZzFX or ChipTone designer first, then copy the parameters into our synth helpers (or just use ZzFX).
2. If we want the designer's exact result with the least effort, ZzFX (about 1 KB, MIT) is the only dependency candidate worth adding. `zzfx` on npm, about 1 KB. We can do without it.
3. Skip Howler.js and Tone.js for now. Revisit Tone.js only if the drumming system gets complicated; a hand-written look-ahead scheduler is probably enough.
4. Use pre-rendered CC0 files only for the keyboard clatter if synthesis sounds poor.
5. Do not use AI SFX services (commercial terms need a paid plan, little benefit). Use BeepBox for loops later; keep Strudel as an offline sketching tool only (AGPL).
6. Update `ART_AUDIO.md` later: "jsfxr or ZzFX" still stands, but add "or plain Web Audio".

## What could not be verified

- Exact bundle sizes of `zzfx`, `howler` (7 KB is the README's claim) and `tone`; no `npm view` or build was run (no installs allowed).
- Whether `jsfxr` is published on npm, and the sfxr.me and bfxr.net URLs and terms.
- Ownership terms for jsfxr, ZzFX and BeepBox output, and the full BeepBox licence and its lamejs dependency licence.
- Strudel's position on music made with it, and ElevenLabs' full terms of use (only the pricing page was read). Other AI SFX services.
- TypeScript typings for ZzFX, and sound quality of any option (nothing was listened to).
- Pricing is as shown on the page today and may change.
