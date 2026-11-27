# Done

Ticket details only. Status, owner and dependencies are in [`TODO.md`](../TODO.md). The tickets below record the request as it was written, so "today" in them means before the work.

### A1: Interaction panel (`ui`)
- Prompts and panels (upgrade, buy, TV, Maestro's desk) overlap the health bars and tooltips above Clods and trolls.
- Only one interaction is active at a time, so show it in a fixed corner of the screen instead of above the world object. Keep the E key hint and clickability.

### A2: Spammable whip (high priority)
- The user wants it tactile: spamming the whip must work.
- Pressing whip during a swing ends the current swing at once and starts a new one. Targets that the rest of the old swing would have reached are not hit.
- This needs progressive hits: a target is hit when the sweep passes its angle. Today all hits apply on the first step of a swing. Each target is hit at most once per swing, so the swing needs a record of what it has hit, or the swept angle so far.

### A3: Wider arc and whip upgrades
- Arc: `arcWidth` is 1.6 rad (about 92°). Make it about 120–130° (about 2.1–2.3 rad). Tuning only (`game`).
- Upgrades: the whip is upgradable, like Clod tiers. Upgrades raise range, motivation refilled per Clod hit, and damage per troll hit.
- Where it is bought (the Maestro's desk?) and the price curve are open.
- Maestro is right handed, so whip should start from start (looking from top at maestro facing up)
- Whip swing shuold start not from - (120/2) deg, but from (120/4) deg starting from character axis. In other words, swing is asymetrical, starts in front of the character and continues a bit over his shoulder

### A6: Fleeing Clods (decided)
- Trigger: motivation at 0. Same threshold as slacking. This flee behaviour **replaces** slacking completely.
- Recovery: one whip hit sends the Clod back to work (it only takes one hit to restore it).
- Flee behaviour, in order:
  1. **Run from the player** whenever the player is within a flee radius. The radius is a constant, about 2 whip lengths for now. Hardcode it: do not import the whip distance.
  2. **Roam** when the player is out of range: move slowly in random directions.
  3. **Bounce off walls**: a fleeing Clod must never get stuck at a wall.
  4. **Flee the nearest enemy** (troll) too.
- Open: none for the design. Tune the radius and speeds in `tuning.ts` (C3).

### A7: Trolls and the player (decided)
- A troll attacks the player: when the player is in its reach and its attack timer is due, the player is pushed out of the troll's reach. Animation is the same as a Clod attack, so it waits for A9.

### F2: Floating pop-ups and TV progress bar
- Token and per-Clod progress pop-ups are built (see the handoff note). The TV bar follows stage completion continuously.
- Moved out: `+1 FPS` pop-ups to the Vow Guy entry in `backlog.md`; explaining where tokens come from to A5.

### R1: Refactor core state to classes
See the handoff note.

### R2: Generic enemies
See the handoff note.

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

### J4: Tokens for killing a troll
- Defeating a troll pays tokens, with a token pop-up.
- Open: the amount, and whether it rises with stage or whip level. Make it configurable per enemy kind.
- Criticals on tokens (H1) should apply to this payout too.

### J5: Steady token income
- Tokens flow constantly. Each Clod yields a steady number of tokens per second, set by its subscription tier.
- The rate per tier is configurable (`tiers` in `game/tuning.ts`). No values given yet.
- Open: whether a Clod pays while fleeing, walking back or rate-limited (guess: only while working); whether whip payouts and prices are rebalanced; how the flow is shown without flooding the screen with pop-ups.
- Criticals (H1) may apply to this income.

### G1: Clod tiers tied to progress
- Each tier looks different on the Clod (placeholder art: a colour, badge or outline per tier is enough). The tooltip and prompt already show the tier name.
- Tier order is Free → Plus → Pro → Ultra. The request calls the third tier "Max", but `GAME_DESIGN.md` section 13a and the code (`SubscriptionTier` `'pro'`) say "Pro". Confirm the name before renaming anything.
- Unlock by progress: stage 1 offers only Free. Each later stage unlocks the next tier (stage 2 Plus, stage 3 Pro, stage 4 Ultra). This mapping is a guess; confirm it and whether a tier unlocks at the start of its stage or when it completes.
- Upgrade offers (`game/upgrade-clod.ts`, `core/tiers.ts`) must stop at the highest unlocked tier. Show the locked tier as not yet available, not as maxed.
- Tuning and prices stay in `game/tuning.ts` (C3).

### I2: Tier motivation capacity and depletion
- Higher Clod plans should start with a higher motivation level, but drain it faster. Today the tiers only lower drain (`drainMultiplier`), and every Clod starts at the same level (`shop.newClodMotivation`).
- Decide: the starting or maximum motivation per tier, and the drain multiplier per tier so the trade-off feels right. Tuning lives in `game/tuning.ts`; the tooltip and tier names in `rendering` and `ui` show the new values.

## Handoff notes

- **Phase 1 (J1, F6, J2, J3, A9), 2026-11-27.** Worktree `.claude/worktrees/phase-1`, branch `phase-1-hud-and-playtest`, one commit per task, not merged. Haiku agents implemented; the coordinator reviewed.
  - J1: `ui/TokenCounter` (yellow, top right) sits in one column with the interaction panel under it, so they cannot overlap. The count is gone from the Maestro's computer and his panel.
  - F6: `ui/ProgressHud` (top left): stage name, percent and bar. The TV and its panel are unchanged.
  - J2: desk columns 80 apart (was 120), rows 70 (was 90). Room sizes, TV, Maestro's desk and player start are unchanged, so the larger levels have empty floor on the right.
  - J3: rate limit 1 / 0.7 / 0.4 / 0.1 s from Free to Ultra. Below 1 s the label shows tenths.
  - A9: `rendering/hit-effect*`, driven by `clod-drained` and `player-repelled`: the troll lunges, a hit Clod shakes and flashes red. The final hit that makes a Clod flee shows too.
  - Seen in a headless Chromium screenshot: HUD, layout and one hit frame. Not checked in motion. With the tighter grid, several Clod tooltips show at once and crowd each other.
  - Checks: `npm run check` passes (tsc, oxlint, vitest 638 passing, vite build).

- **A7, 2026-11-26.** Trolls repel the player. Worked in worktree `/home/nerqus/Work/fgr-game-a7` on branch `a7-troll-repels` from `master`. Not committed.
  - `core`: `Player.repel` (`Repel`: `none` or `pushed` with `from` and `distance`) and `Player.withRepel`. `Enemy.secondsUntilAttack` (every enemy kind; `withSecondsUntilAttack`). Event `player-repelled` (`enemyId`, `enemyKind`). Contract: `game` starts a push (writes `player.repel`); `physics` slides the player and clears the push.
  - `game`: new `enemy-attacks.ts` (`createEnemyAttackRule`, runs after the enemy rule). A due enemy with the player within `attackReach` pushes the player to `repelDistance`. At most one push per step; the others wait at 0. Tuning in `tuning.enemies.troll`: `attackReach` 26, `attackIntervalSeconds` 0.5, `repelDistance` 64 (player and troll radius are 10 each). Raised after playtest: the push was too small and the repel came too slowly.
  - `physics`: new `repel.ts` (`repelStep`). `physics-system` slides the player towards the push's goal at `repelSpeed` (400) before its own movement, stopped by walls and desks. The push ends on arrival or at a wall. A push is not restarted while one is in progress.
  - `audio`: `player-repelled` plays the troll hit sound (`ENEMY_SOUNDS.troll.repelled`). Placeholder until a sound is chosen.
  - Not done (A9): no animation. The push is a fast slide (about 0.16 s for 64 units), not a jump. Check by eye.
  - Not verified in a browser: the reach and push distances and the attack interval (C3 tuning).
  - Checks: `npm run check` passes (tsc, oxlint, vitest 568 passing, vite build).

- **Troll hits replace distraction, 2026-11-26 (no task ID, requested directly).** Distraction is gone. A spamming troll now hits its Clod about once a second instead. The "Attack" note in the troll pursuit entry below is superseded.
  - `core`: the `distracted` Clod activity, `Clod.distractedBy` and the `clod-distracted` sprite are removed. A removed troll leaves its Clod unchanged. Spamming carries `secondsUntilHit` (0 on arrival, so the first hit lands at once). `hitClod(clod, motivationLoss)` lowers motivation by the loss, down to 0.
  - `game`: `enemies.ts` `landHits` runs after pursuit, so a hit to zero is fled by the motivation rule in the same step. Working drain is the same as before (`distractedDrainMultiplier` removed). Tuning: `enemies.troll.hitIntervalSeconds` 1 and `hitMotivationLoss` 0.1 (per hit: about 0.1 a second on top of the 0.08 a second drain). Hits do not apply the tier's drain multiplier, so better tiers take the same hit. Tune in C3.
  - Rendering: the `!` label and distracted sprite are gone. The spamming troll's own animation (`troll-figure`) is unchanged.
  - Not decided: whether a hit should emit an event (for sound or a pop-up). None is emitted yet.
  - Checks: `tsc -b`, oxlint, vitest (559 passing) and `vite build` all pass. Not committed.

- **Troll pursuit, 2026-11-26 (no task ID, requested directly).** A fleeing Clod is no longer followed. Trolls take the nearest free Clod instead.
  - Rules: a troll keeps its Clod unless it flees. Then it takes the nearest Clod that is not fleeing and not claimed by another enemy. A Clod walking back is still chased, not spammed. With no free Clod, the troll roams (like a fleeing Clod: random headings, walls stop it).
  - `core`: `Enemy` gains the `roaming` activity (`heading`, `secondsUntilTurn`), `startRoaming()` and `roamedTo()`. `clodId` is now `ClodId | null` (null while roaming). `claimedClodIds()` skips roaming enemies.
  - `game`: `enemies.ts` `pursue` holds the rule. Enemies pursue one after another, so two never take the same free Clod.
  - `physics`: new `roam.ts` (`roamStep`) is shared by fleeing Clods and roaming trolls. Roaming trolls use `roamSpeed` (25), not the walking `enemySpeed`. The random draw order for fleeing Clods is unchanged.
  - Attack: not added as a new mechanic. A spammed Clod is already distracted, and distraction drains motivation at twice the rate (`distractedDrainMultiplier`). Say so if the user wants a separate hit on motivation.
  - Not verified by eye in a browser: how roaming trolls look (the figure is unchanged) and whether the nearest-Clod switch feels right.
  - Checks: `tsc -b`, oxlint, vitest (561 passing) and `vite build` all pass. Not committed.

- **R2, 2026-11-26.** Enemies are generic; trolls are the first kind.
  - `core`: `Enemy` (`state/enemy.ts`) is an abstract base class. `Troll` extends it with `variant`. Transitions return the same subclass. `GameState.trolls` is now `enemies` (`enemyById`, `withEnemy`, `withEnemies`, `addEnemy`, `withoutEnemy`). `TrollId` is now `EnemyId` (`enemy-N`). Events are `enemy-arrived`, `enemy-hit`, `enemy-defeated`, `enemy-removed`, each with `enemyId` and `enemyKind`. `Clod`'s `distracted` activity uses `enemyId`. The overridable behaviour is `engagePoint`. `hitClod` is an empty placeholder (enemies do not hit Clods yet).
  - `game`: `enemies.ts` holds the generic rules (follow, spam, distract, remove, damage). `troll-spawner.ts` holds the troll spawn timer. Body values are per kind in `tuning.enemies` (radius, hit box, health, spam and arrival distances). `troll` keeps only spawn timing. `trollDamage` is now `enemyDamage`.
  - `physics`: walking enemies use `enemySpeed` (was `trollSpeed`).
  - `rendering`: `enemy-figure.ts` dispatches per kind (`troll-figure.ts` for trolls, a placeholder circle otherwise). `figure.ts` holds the shared figure helpers. `enemy-bar.ts` is the health bar for any enemy. `names.ts` and `tooltip.ts` give `enemyName` and `enemyTooltip`, with troll content kept per kind.
  - `audio`: `ENEMY_SOUNDS` maps each kind to its sounds. It is exhaustive over `EnemyKind`.
  - Behaviour is unchanged on purpose. Tests were renamed and the event expectations gained `enemyKind`. New tests cover subclass fields surviving a change, the `engagePoint` override, and the placeholder visuals.
  - Not done: per-kind pursuit and spawn rules beyond trolls, and a second enemy kind. The placeholder for unknown kinds is only visible when a kind has no figure of its own.
  - Checks: `tsc -b`, oxlint, vitest (553 passing) and `vite build` all pass. Not committed.

- **A1, 2026-11-26.** The interaction panel (action, info, Maestro desk, TV) is now pinned to the top-right corner (`CornerPanel.tsx`, `hud-styles.ts` `corner`), not placed over the world object. `PromptView` no longer has an `anchor`. Removed `PlacedPanel.tsx` and `placement.ts` (and its test). `Hud` no longer takes `worldToScreen`; `GameView` stops passing it.
  - Left alone: `promptAnchor` in `core` (still tested, now unused by the UI) and `worldToScreen` on the engine. Remove them in a `core` contract task if nobody needs them.
  - The E key hint and click-to-buy still work. Clicks in the corner stop at the panel, as before.
  - Not verified by eye in a browser. Check the corner does not hide anything important, and that the TV panel fits at the chosen size.
  - Checks: `tsc -b`, oxlint, vitest (391 passing) and `vite build` all pass. Not committed.
- **A2, 2026-11-26.** Spammable whip with progressive hits. A whip press starts a new swing at once, cancelling any swing in progress. A target is hit when the leading edge first reaches it, at most once per swing; targets the old swing had not reached are not hit.
  - `core`: new `sweepFraction(progress)` (`math/sweep-fraction.ts`, exported). It is the one easing shared by the game's hits and the drawn edge in `rendering/sweep.ts`, so they agree. This is the only `core` change: no `Whip` type change.
  - `game`: `whip.ts` applies hits per step over the swept range (`from`, `to`]. New `sweepEntryFraction` in `arc.ts` gives where the edge first touches a circle. A press at the crack hits targets at the start of the arc (fraction 0), so the rest hit as the swing runs out. Hits now land a few steps after the crack. Tests that expected an immediate hit now let the swing run out.
  - Rendering: only the easing changed; no new draw code.
  - Not verified by eye in a browser: check that spamming feels right and that hits line up with the visible edge. Tuning (swing length, cooldown) is for C3 and A3.
  - Checks: `tsc -b`, oxlint, vitest (403 passing) and `vite build` all pass. Not committed.
- **A3, 2026-11-26.** Wider arc, asymmetric swing, and whip upgrades bought at the Maestro's desk.
  - Arc: `arcWidth` 2.2 rad (about 126°). The swing now starts a quarter arc behind the aim and sweeps past it (three quarters ahead). The side is a guess from "starts in front, continues over the shoulder": the sweep still runs towards larger angles. Check by eye and flip the sign if it looks wrong.
  - `core`: new `swingStartAngle` (`math/swing-start.ts`, exported). `Player.whipLevel` (0 = starting whip). `Shop.whipUpgrade` (`available` with price, or `max-level`). Action `upgrade-whip`, events `whip-upgraded` and rejection `whip-max-level`.
  - Upgrade choices (all open in the ticket, now set in `tuning.ts` under `whip.upgrade`): one track, max level 4. Each level adds 8 range, 0.05 motivation refill per Clod hit, and 1 troll damage. Price 40, then doubling (40, 80, 160). Not gated by stage. Bought by clicking the second row of the Maestro's desk panel; E still buys the office upgrade.
  - `game`: `whip-stats.ts` (pure stats per level), `whip-offer.ts` (the only writer of `shop.whipUpgrade`), `whip-upgrade.ts` (the purchase). The sweep and hits read the level's stats.
  - `ui`: the Maestro panel shows the whip row ("Upgrade whip to level N (price)" or "Whip maxed").
  - Not verified by eye in a browser: arc width, swing side, and whether the upgrade prices feel right (C3 tuning).
  - Checks: `tsc -b`, oxlint, vitest (417 passing) and `vite build` all pass. Not committed.
- **Whip auto-target, 2026-11-26 (no task ID, requested directly).** The whip no longer aims at the mouse or the facing. On a press it turns to a target in reach: enemies (trolls) first, then Clods. Enemies beat a closer Clod. Among Clods in reach, the one with the lowest motivation wins (the nearest among equals). If nothing is in reach, it swings symmetrically about the facing.
  - "In reach" means the target's hit box reaches the whip range (centre distance minus half its larger side is at most the range), the same reach the sweep uses. A targeted swing keeps the A3 asymmetric start (a quarter arc behind the aim). A facing swing is centred on the facing.
  - `core`: `Whip` swinging state gains `startAngle` (where the arc begins). Rendering and hits now read it instead of recomputing it. This is the one `core` change.
  - `game`: new `whip-aim.ts` (`findWhipTarget`, `planSwing`). `whip.ts` uses it. `aimAngle` is no longer exported from `game`.
  - Left alone: the input still sends `WhipAim` (mouse point or facing), but the rule ignores it. Remove it from `core` and `input` in a later contract task if nobody needs it.
  - Behaviour change worth knowing: Clods behind the player are now hit (the whip turns round for them).
  - Tests: `whip-aim.test.ts` (new) and `whip.test.ts` updated; the arc-edge and cancel-retarget tests were rewritten for targeting. The retarget-cancel test was removed because the first swing now aims at the seat; the mid-swing restart test still covers cancelling.
  - Not verified by eye in a browser: whether the turn reads well, and whether a facing swing feels right when a target is just out of reach.
  - Checks: `tsc -b`, oxlint, vitest (423 passing) and `vite build` all pass. Not committed.
- **A6, 2026-11-26.** Fleeing Clods replace slacking. A Clod at 0 motivation runs from threats, roams when none is near, and one whip hit sends it back to work.
  - `core`: `ClodActivity` `slacking` becomes `fleeing` with `position`, `heading` and `secondsUntilTurn`. New `clodPosition(clod, seat)` (exported): the Clod's own position while fleeing, otherwise its seat. Event `clod-started-slacking` becomes `clod-started-fleeing`. The `Clod` comment now says it has a position only while fleeing.
  - `game`: new `flee.ts` (`startFleeing`). Motivation at 0 starts fleeing from the seat, as does a distracted Clod whose troll leaves at 0. A hit on a fleeing Clod works again. Whip hits and auto-aim read `clodPosition`, so a fleeing Clod is hit where it runs, and at 0 motivation it is the first Clod the whip turns to.
  - `physics`: new `clod-movement.ts` (`moveFleeingClod`, `walkBackClod`), called from the physics system. It runs from the nearest threat (player or troll) within `fleeRadius` at `fleeSpeed`. Otherwise it roams at `roamSpeed` and picks a random heading every 1–3 s. Walls stop it (no bounce). It ignores desks. Tuning is in `physics/tuning.ts` (`fleeRadius` 112, hardcoded, not linked to the whip range). `physics` now also writes fleeing Clods' position and heading, and returning Clods' position (contract updated in `core/contracts/simulation.ts`).
  - `rendering`: a fleeing Clod is drawn and hit-boxed at its position, with the `!!` label. Its sprite is still the placeholder `clod-slacking` (id kept, so the art can be renamed later). The flee sound is still the `slack` cue.
  - Follow-up after playtest feedback: (1) wall bounce removed; (2) a whipped Clod now walks back to its seat (new `returning` activity, `returnSpeed` 60 in `physics/tuning.ts`) and works again on arrival (`motivation.returnArrivalDistance` 2). A returning Clod is still a whip target and can be hit again; (3) trolls target the Clod, not the desk: each troll follows its Clod's live position and spams from `troll.spamDistance` (20) beside it, and chases again if the Clod flees or walks back. `deskGap` is removed. Trolls use the same flee radius as the player.
  - Choices to check by playing: a spam spot can sit over the desk's footprint, since trolls ignore desks (the troll draws over the desk). Trolls cannot catch a fleeing Clod (it runs faster); they catch it once it roams or walks back. A Clod that runs into a wall or corner while fleeing stops there until the threat leaves or its roam timer picks a new heading. Trolls still spam a fleeing Clod with no effect on it (F3 covers troll behaviour).
  - Test change: `office-playthrough.test.ts` sets fleeing Clods back to work in its stage-1 shortcut (it previously set motivation only, which a fleeing Clod ignores).
  - Not verified by eye in a browser: flee speed against the player's 160, roam speed, the walk back, and trolls chasing a moving Clod.
  - Checks: `tsc -b`, oxlint, vitest (450 passing) and `vite build` all pass. Not committed.
- **R1, 2026-11-26.** Refactor core state to classes. `GameState`, `Office`, `Player`, `Clod`, `Troll`, `Shop` and `PortProgress` are now immutable classes in `core/state`, with the behaviour that belongs to each object as methods.
  - `clodPosition`, `game/flee.ts`, `stageStatus` and `officeSolids` are replaced by methods: `Clod.positionAt`, `Clod.startFleeing`, `PortProgress.stageStatus` and `Office.solidRects`.
  - Call sites updated in `game`, `physics`, `rendering`, `scenes`, `ui` and tests. Never spread an instance; use or add a method.
  - Checks: `npm run check` passes with 544 tests.
  - Not checked by playing in a browser.
- **F2 progress pop-ups, 2026-11-27.** Each working Clod now pops its own progress number every 0.5 s (`PROGRESS_TICK_SECONDS` in `rendering/floater-store.ts`), showing its share of the stage to one decimal, e.g. `+0.2%`. Four working Clods give four pop-ups per tick.
  - `core`: new event `clod-progressed` (`clodId`, `share` as a fraction of the stage), emitted by the progress rule for each working Clod each step. The contract change is in `core/contracts/events.ts`.
  - `game`: `progress.ts` reports each Clod's share and sums them for the stage completion as before.
  - `rendering`: `progressFloater` is removed from `floater.ts`. The store tallies each Clod's share and pops when its tick has passed; a tally restarts after each pop.
  - Tests: exact-event assertions in `progress`, `stages` and `office-scene` tests use the new `withoutProgressEvents` helper (`game/testing.ts`). `event-sounds.ts` treats the new event as silent.
  - Choice to check by playing: all Clods start their tick together, so they pop at the same moment. The 0.5 s interval is untuned.
  - Checks: `tsc -b`, oxlint, vitest (609 passing) and `vite build` pass. Not committed.
- **Phase 2 (tokens and tiers), 2026-11-27.** Tier rename, then G1, I2, J4 and J5, one Haiku agent each, in that order. The values and rules were decided by the user.
  - Tiers are now Free, Pro, Max, Ultra (ids `free`, `pro`, `max`, `ultra`). The old Plus values are on Pro, the old Pro values on Max. The phase 2 tickets use the old names.
  - **G1:** a tier unlocks when its stage starts (Pro at It runs, Max at It renders, Ultra at It performs). The mapping is `TIER_UNLOCK_STAGE` in `core/tiers.ts`, not in tuning, because `ui` needs it. New rejection `tier-locked`. Each tier has a coloured bar under the Clod. The top tier prompt reads "Top tier".
  - **I2:** capacity 100/125/150/200, drain x1/0.8/0.6/0.4 (changed on 2026-11-27 at the user's request from x1/1.4/1.8/2.6, so higher tiers drain slower; 8/6.4/4.8/3.2 points a second). `Clod.motivation` stays a fraction of capacity; refill, drain and troll loss are in points and divided by capacity. A whip hit therefore refills 20% of the bar on every tier. The Clod bar widens with capacity and the tooltip shows points.
  - **J4:** flat 25 tokens (`defeatTokens` per enemy kind), with a token pop-up and the existing defeat sound. `enemy-defeated` carries `tokensEarned`.
  - **J5:** 1/2/4/8 tokens per second (whole numbers, changed on 2026-11-27 at the user's request from 0.5/1/2/4 and a 2 s pop interval), working Clods only, no whip or price rebalance. Fractions carry over in `GameState.tokenRemainder`. The HUD shows the total rate as whole numbers; each working Clod pops its income as `+N T` every 1 s (`INCOME_TICK_SECONDS` in `rendering/income-pops.ts`), whole tokens only, no sound.
  - Criticals (H1) are not built.
  - Not checked in a browser: tier bar, wider motivation bar, two-line token counter, kill pop-up. Balance is untuned (C3).
  - Checks: `tsc -b`, oxlint, vitest (693 passing, `--configLoader runner` in the sandbox) and `vite build` pass.
