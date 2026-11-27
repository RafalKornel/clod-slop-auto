# Phase 1: HUD and playtest fixes

Well defined and ready to implement. Ticket details only. Status, owner and dependencies are in [`TODO.md`](../TODO.md).

### J1: Yellow tokens in the UI
- Tokens are yellow. Assumption: this covers the counter and the token pop-ups.
- Show the count in a UI element on screen, not on the Maestro's computer or any other in-world object. This replaces the "no token counter in the HUD" decision (`GAME_DESIGN.md` section 13a).
- Top-right corner, like money (from the GTA-style HUD idea). The interaction panel (A1) sits there now, so the two must not overlap.
- The desk stays the place to buy upgrades. Open: whether it keeps showing the count too. Default if not answered: remove it.

### F6: Progress in the HUD
- Progress sits in the top-left corner, like health in a GTA-style HUD.
- The TV and its detail panel stay.
- The token half of the original idea is J1. Build the two so they fit together.

### J2: Compact desk layout
- Desks sit closer together so that a swing hits more Clods at once.
- Layouts are in `scenes/office-levels.ts`. Check every office level, and that the player can still walk between desks and reach each interaction.
- A tighter layout also makes it easier to rate-limit motivated Clods. Check by playing (C3).

### J3: Rate limit by tier
- The duration depends on the Clod's tier and stays configurable (`tiers.*.rateLimitSeconds` in `game/tuning.ts`).
- Starting values from the user: Free about 1 s, Ultra 0.1 s. Today: Free 3, Plus 2.5, Pro 2, Ultra 1.
- Plus and Pro were not given. Default: Plus 0.7 s, Pro 0.4 s. Tune in C3.

### A9: Troll attack animation
- A spamming troll hits its Clod about once a second (`enemies.troll.hitIntervalSeconds`), but the only cue is the `@#!?` label in `troll-figure.ts`.
- Show each hit: a short swing or lunge on the troll, and a flash or shake on the Clod. Tie it to the hit timer so the animation matches the motivation drop.
- Placeholder art only.

### C3: Playtest and tune
- Open question: is whipping and juggling fun? Every number is still untuned.
- Recent change to tune against: troll health is now 100 (was 3), and a whip hit's damage to a troll equals the free-tier motivation refill in points (20 at level 0, +5 per whip upgrade level), so a troll takes about five hits at level 0.
- Also tune the flee radius and speeds (A6), the troll push (A7) and the progress pop-up interval (F2).
- The values live in `src/game/tuning.ts` (whip, troll, interaction, tiers, shop and progress), `src/scenes/office-levels.ts` (layouts and prices) and `src/physics/tuning.ts` (speeds).
