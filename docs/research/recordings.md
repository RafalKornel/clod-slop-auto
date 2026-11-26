# R6: Recorded audio (libraries and own recordings)

Checked 2026-11-26. Items marked **unverified** come from memory, not a page I read today. Not legal advice.

## Sources and tools found

| Source | Link | Notes |
|---|---|---|
| Freesound | https://freesound.org/help/faq/ | Largest pool; has keyboard, siren, crowd, stamp, door, whip. Search filter by licence (CC0). |
| Sonniss GDC bundle | https://sonniss.com/gameaudiogdc | GDC 2024 bundle: 9 zips, 23.5 GB, pro-quality. No 2025 bundle; 2026 bundle on gdc.sonniss.com (unverified contents). |
| Kenney audio | https://kenney.nl/assets/category:Audio | Packs: Impact Sounds, Interface Sounds, Voiceover Pack, Music Jingles, etc. Mostly UI/impacts, not office ambience. |
| Pixabay sound effects | https://pixabay.com/service/license-summary/ | Large, easy, no login needed to browse (unverified). |
| OpenGameArt audio | https://opengameart.org/art-search-advanced?field_art_type_tid%5B%5D=12 | Mixed licences per item (CC0, CC-BY, GPL, OGA-BY). Unverified today. |
| Audacity / ocenaudio | https://www.audacityteam.org / https://www.ocenaudio.com | Free editors (Audacity is GPLv3; ocenaudio is free, closed source). Both unverified today. |
| ZzFX / jsfxr | already in ART_AUDIO.md | Procedural whip, blips, stamp thud; no files needed. |

## Licence, attribution and cost

- **Freesound** (verified): free with a registered account. CC0 = no credit needed. CC-BY = must credit sound name, author, link, licence. CC-BY-NC = no commercial use. Avoid NC. Filter to CC0 (preferred) or CC0 + CC-BY. Uploaders may add AI-training preferences; irrelevant to us for playback.
- **Sonniss GDC** (verified): free, royalty-free, commercial use, no attribution, lifetime, unlimited projects. Forbidden: AI/ML training, and redistributing the files as a sound library or sample pack, including edited. **Our repo is probably public, so committing raw files could count as redistribution. Ship only trimmed in-game clips, and check the full licence page** (unverified).
- **Pixabay** (verified): no attribution, commercial use allowed, modification allowed. Not allowed: standalone redistribution of unchanged files, and use with recognisable trademarks or logos. Parody use is a grey area; the licence text does not mention it.
- **Kenney**: the page I fetched did not state a licence (unverified). Kenney is widely known as CC0; confirm on each pack page before use.
- **OpenGameArt**: per item. Prefer CC0; CC-BY needs credit; GPL items are unsuitable.
- Everything imported goes into `CREDITS.md` (file, source, author, licence, URL), as ART_AUDIO.md already requires.
- Cost: all free. Own recording: a phone (zero cost) or a cheap USB mic (about 20-50 USD, unverified).

## Recording our own

- Phone voice-memo app or a USB mic; record in a quiet room, soft furnishings or a coat over the head for dead acoustics. Record as WAV or highest-quality m4a, 44.1 or 48 kHz, mono.
- Cleanup in Audacity/ocenaudio: trim silence, noise reduction (sample room tone), high-pass about 80 Hz, light compression, normalise to about -1 dBFS (barks) or loudness-match across clips.
- Own props: keyboard, a stamp (or a mug on a book), a door, a rolled belt for the whip crack. Faster and licence-free versus searching.
- **Voice barks**: the author or a friend performs original shouted lines ("Off tempo!", "Again!", "Rush!"). Fits the policy; no film clips, no imitation of the actor. Keep the delivery generic gruff, not a mimic. A pitch-shift or a bit of distortion can add comic character. Get written consent from any friend and note it in CREDITS.md.
- **AI voice tools** (e.g. ElevenLabs, text-to-speech, voice design): they could produce an original stock voice with shouting, but I did not verify any current terms. Check per tool: commercial rights on free vs paid tiers, whether attribution is needed, and bans on cloning a real person. Use only a preset or designed voice, never a clone or "sound like X". Quality of shouted comic barks from TTS is often flat (unverified). A human recording is the safer, cheaper option.

## Jazz drum loops

- Not researched in depth. Candidates to look at: Freesound CC0 "jazz drums" loops, OpenGameArt CC0 loops, Pixabay music (unverified). Brushed/swing loops at a known BPM are needed for the adaptive layers (separate stems per layer ideally, which public loops rarely provide).
- Safest for the adaptive-drumming feature: generate our own with BeepBox, Strudel or a DAW, exported as per-layer stems on a shared tempo grid. Do not use the film's soundtrack or well-known jazz pieces.

## Viability for the prototype

- **Real-world SFX (keyboard, office, siren, crowd, door, stamp): yes.** Freesound CC0 plus Pixabay cover them in minutes.
- **Whip crack: yes**, from Freesound or by ZzFX; also trivial to record.
- **Voice barks: yes**, by own recording; 5-10 short clips is an evening's work.
- **Jazz loops: partly.** Generic loops are easy; stems that align for adaptive layering are likely to need our own authoring.
- **Overall: yes**, with the licence bookkeeping as the main discipline.

## Effort to integrate

- Formats: WebM/Ogg Opus is smallest (about 24-48 kbps is fine for barks/SFX); MP3 is universal; WAV is huge, only for sources. Opus-in-Ogg support in Safari is **unverified** for older versions; Opus in WebM or MP3 as fallback is the safe route. For a prototype, MP3 or AAC alone is simplest. (Browser support is unverified today.)
- Loading: `fetch` then `AudioContext.decodeAudioData`, cache `AudioBuffer`s, play via `AudioBufferSourceNode`. Looping and layered stems need sample-accurate start times (`start(when)`), and loops should be seamless (trim at zero crossings; MP3 adds encoder padding, so Opus/WAV or Ogg is better for loops).
- Resume the `AudioContext` on first user gesture (browser autoplay rules).
- Sizes (estimates, unverified): SFX 20-100 KB each, barks 10-40 KB, ambience loops 200-500 KB, a drum layer loop 100-300 KB. A first set stays under about 3 MB. Put files under `public/audio/`, keep sources outside the repo.
- Vite needs no plugin for static assets.

## Recommendation

1. For the first playable, keep procedural SFX (ZzFX/jsfxr) and add 6-10 CC0 Freesound/Pixabay clips (keyboard, ambience, siren, stamp, door, crowd). Log each in `CREDITS.md`.
2. Record the Maestro barks ourselves; skip AI voices unless a tool's terms are confirmed and it uses an original designed voice.
3. Author the drum stems ourselves (BeepBox, Strudel or a DAW) for the adaptive system.
4. Avoid CC-BY-NC, GPL, and clips whose licence is unclear. Do not commit raw Sonniss files.
5. Dependency candidates: none required (native Web Audio). Optional: `zzfx` (tiny procedural SFX) and `howler` (simpler playback and sprite sheets, but not needed if we use Web Audio directly). Neither installed.

## What could not be verified

- Kenney pack licences, OpenGameArt and Pixabay music licences, ocenaudio and Audacity current licensing.
- Current browser support for Ogg Opus (notably Safari), and the exact file sizes above.
- Any AI voice tool's current terms and output quality.
- Availability and licensing of suitable CC0 jazz drum loops, and the Sonniss 2026 bundle.
- Whether committing Sonniss-derived clips to a public repo counts as redistribution.
