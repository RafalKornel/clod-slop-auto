# Art and Audio Brainstorm

> Status: brainstorming draft, synced with `TODO.md` on 2026-11-27. Everything here is a proposal.

## 1. Goal

Fun, and recognizable at a glance, using only original or properly licensed material.

**Principle: evoke, don't copy.** Players recognize a *combination* of traits and behaviour in context. We don't need anyone's face, logo, film frames or voice. The closer a design gets to the original, the higher the legal risk, parody names included. This is not legal advice.

## 2. Recognition kit

| Reference | Visual cues | Behaviour cues | Audio cues |
|---|---|---|---|
| The Maestro | Shiny bald head, tight black T-shirt, heavy brows, red angry face | Stops dead, raises a closed fist, then explodes; points in your face | Jazz drum fill, cymbal crash, sudden silence, original gruff barks ("Off tempo!") |
| Clods | Small boxy orange helper, dot eyes, stubby legs | Frantic typing, sweating, eager nodding | Keyboard clatter in drum rhythm, cheerful blips |
| Publisher agents | Dark suits, sunglasses, briefcase of paperwork, original star-like badge that is clearly not the real logo | March in formation, stamp "TAKEDOWN" | Siren, rubber stamp thud |
| DMCA agent (built, placeholder) | Navy suit and fedora with an amber band, dark glasses, a sheet of paper | Walks to the TV, stands there with a "TAKEDOWN" label | Stamp thud, paper rustle, descending buzzer |
| The city game | Sunset pink and orange, palm trees, neon | Fake screenshots on the monitor | Synthwave sting at milestones |
| Trolls | Hoodie, avatar-style heads, chat bubbles | Wander between desks, spam | Notification pings |
| The Vow Guy | Anonymous avatar, napkin, fork | Watches the FPS counter nervously | Gulp, drumroll |

**Where recognition happens in top-down:** sprites are tiny, so add large **dialogue portraits** and a title screen with the characters facing the player. The bald head also reads very well from above.

## 3. Visual style

**Decision: not made yet.** The prototype uses AI-drawn pixel art placeholders and basic shapes. The options below are for later.

| Style | Verdict |
|---|---|
| **Pixel art** (leading candidate) | Cheap to animate, forgiving, suits top-down, hides small inconsistencies |
| Flat vector / SVG cartoon | Crisp at any size, easy to generate in code, less character |
| Hand-drawn | Most personality, slowest |

Proposed specs: 32×32 tiles, 48×48 characters, one shared limited palette, 4 walking directions (left can mirror right).

### Minimum animations for the first playable

- Maestro: idle, walk, whip
- Clod: typing, fleeing, walking back, rate limited, whipped reaction
- Troll: walk, spam, attack
- Props: desk, monitor, server, drum kit (whip upgrades), motivation bar, floor and walls

### Wanted next (see `TODO.md`)

- **Whip:** drawn in code as a tapered rope with a per-level style (`rendering/whip-style.ts`), crack spark, charge rings and spin trail. Synth sounds: swish, crack (higher per level), charge pings, spin whooshes. Final art can replace the rope colours and sparks.
- **Troll attack (A9):** a short swing or lunge on each hit, and a flash or shake on the Clod, timed to the motivation drop. The push on the player uses the same animation.
- **Clod tiers (G1):** each tier looks different. A colour, badge or outline is enough for now.
- **Critical hits:** a larger floating number in its kind's colour, ending with "!". No separate smack.
- **Frenzy:** a Clod in frenzy vibrates and glows. For now a basic effect is enough: a small shake plus a tint or outline. It must read clearly as "boosted" at a glance. A short sound plays when it starts, none when it ends. Final look is decided with #28.
- **Floating numbers:** values grow with progression without the text growing on screen.

Current stand-ins: a fleeing Clod reuses the old slacking sprite and sound, and a troll's push reuses the troll hit sound.

## 4. How to get the visuals

| Source | Use for | Watch out for |
|---|---|---|
| **Drawn in code** (pixel grids or SVG, written with an AI coding assistant) | Placeholders, Clods, UI, effects | Weak for expressive characters |
| **Free asset packs** (Kenney, OpenGameArt, itch.io) | Office furniture, tiles, UI | Check each licence; prefer CC0 |
| **AI image generators** | Concept art, portraits, title screen | Frame-to-frame consistency is poor; check the tool's terms; never prompt with real people, films or brands |
| **Pixel editors** (Aseprite, LibreSprite, Piskel) | Cleaning and animating sprites | Takes manual time |
| **Commissioned artist** | Final main characters | Cost; agree on usage rights |

**Recommended pipeline**

1. Build the prototype with coloured shapes and code-drawn sprites.
2. Make a one-page style test: Maestro, Clod, one desk.
3. Show it to someone cold: "Who is this?" Adjust until they get it.
4. Generate or draw concepts, then redraw as sprites by hand.
5. Replace placeholders only once gameplay is fun.

## 5. Audio

| Need | How to get it |
|---|---|
| Sound effects (whip, blips, coins) | Own synth on Web Audio, designed by ear in ZzFX or ChipTone (see `docs/RESEARCH.md`) |
| Real-world sounds (keyboard, siren, crowd) | Freesound filtered to CC0, or record our own |
| Voice barks | Record ourselves or a friend doing an *original* angry teacher. No film clips, no cloning or imitating the actor's voice |
| Music | Original jazz drum loops (BeepBox, Strudel, a DAW) or CC0 / CC-BY tracks. Do not use the film's soundtrack or its well-known jazz pieces, or covers of them |

### Adaptive drumming audio (confirmed feature, after the first playable)

Not required for gameplay. The first playable only needs simple sound effects.

- Each working Clod adds a percussion layer. A motivated office sounds like a tight band; a fleeing Clod falls out of rhythm. The player can **hear** who needs whipping.
- Perfectly timed whips land on the beat and give a combo.
- A raid cuts the music to silence, then the siren.
- Each milestone plays a short fanfare.

This is the strongest hook available: it ties the drumming joke directly into gameplay.

## 6. Tracking licences

Keep a `CREDITS.md` from the first imported asset: file, source, author, licence.

## 7. Open questions

1. Who makes the final art: us with AI help, or is there an artist?
2. Any budget?
3. Final style (deferred until after the prototype).
4. Voiced barks, or text bubbles with grunts?
