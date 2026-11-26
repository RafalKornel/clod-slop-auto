# TODO

Shared task list for all agents. Design: `GAME_DESIGN.md`, `ART_AUDIO.md`. Code rules: `ARCHITECTURE.md`. Completed phases before this list are in git history.

## Handoff protocol

1. Take only a task whose status is `todo` and whose dependencies are all `done`.
2. Before starting, set status to `in progress` and fill in the owner.
3. Edit only the files or module listed for the task. Changes to shared contracts (`core`) need their own task.
4. Definition of done for code: type check, lint, tests and build all pass.
5. When finished, set `done` and add a handoff note at the bottom.
6. If stuck, set `blocked`, say why, and stop.
7. **Never install dependencies.** Only the user installs packages. Propose them under "Dependency requests" below and continue without them, or mark the task `blocked`.
8. Parallel agents must not edit the same file. **One coordinator updates this file**; workers report their status and handoff note to it.

Statuses: `todo`, `in progress`, `blocked`, `done`.

## Carried over: C3, playtest and tune

| ID | Task | Depends on | Status | Owner |
|---|---|---|---|---|
| C3 | Playtest and tune: is whipping and juggling fun? | D1–D9 (completed, removed from this list) | todo | |

Open question: is whipping and juggling fun? Every number is still untuned. The values to tune live in `src/game/tuning.ts` (whip, troll, interaction, tiers, shop and progress), `src/scenes/office-levels.ts` (layouts and prices) and `src/physics` (speeds).

## Phase A: playtest feedback (2026-11-26)

Not started. Do not spawn until the user asks. Decisions in `GAME_DESIGN.md` section 13b. Modules and order are a first guess; split into `core` contract tasks when planned.

| ID | Task | Module | Depends on | Status | Owner |
|---|---|---|---|---|---|
| A1 | Interaction panel in a fixed screen corner | `ui` | none | done | agent (A1) |
| A2 | Spammable whip: cancel and restart mid-swing, progressive sweep hits | `core`, `game`, `rendering` | none | done | agent (A2) |
| A3 | Wider whip arc (about 120–130°) and whip upgrades: range, Clod refill, troll damage | `core`, `game`, `ui` | A2 | todo | |
| A5 | Tutorial explaining each part of the game | `ui`, `game`? | A1 | todo | |
| A6 | Idea: low-motivation Clods flee, chase and whip them back | `core`, `game`, `physics` | A2 | todo (needs design) | |
| A7 | Idea: trolls act on the player, for example push the Maestro away | `game`, `physics` | none | todo (needs design) | |
| A8 | Whip look and feel ("not really whipping") | `rendering`, `audio` | A2 | todo (needs design) | |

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

### A5: Tutorial
- The game is unreadable now. Explain each part: moving and whipping, motivation and slacking, rate limiting, trolls, buying desks and Clods, tiers, the TV and stages, the Maestro's desk, tokens and office upgrades.
- Format (step-by-step first run, contextual hints, or both) is open.

### A6: Fleeing Clods (idea)
- When a Clod's motivation gets too low, it leaves its desk and runs away. The player chases it and whips it until it goes back to work.
- Open: threshold, flee behaviour, hits needed, whether it replaces or adds to slacking.

### A7: Trolls and the player (idea)
- Trolls should interact with the Maestro, for example push him away. Open: when and how strong.

### A8: Whip look and feel
- The user says it is "not really whipping". Left for now; revisit after A2 and A3.

## Phase F: third vision feedback (2026-11-26)

Recorded only, not started. Do not spawn until the user asks. Decisions and open questions in `GAME_DESIGN.md` section 13c. The user wants a brainstorm to set the direction (Vampire Survivors style chaos) before any of these are planned or built.

| ID | Task | Module | Depends on | Status | Owner |
|---|---|---|---|---|---|
| F1 | Brainstorm: direction (Vampire Survivors style), and what the escape-at-zero replacement is | design | A1–A8 | todo (needs brainstorm) | |
| F2 | Floating pop-ups: `+3 T`, `+1%`, `+1 FPS`, with a continuous progress bar on the TV | `ui`, `rendering` | F1 | todo (needs design) | |
| F3 | Troll behaviour: stop the escape cascade; troll hits no longer pull Clods away | `game`, `core` | F1 | todo (needs design) | |
| F4 | Movement speed: increase, progression, upgrade or power-up (choose one) | `game` (tuning), `core` | F1 | todo (needs design) | |
| F5 | Power-ups: drop from a fully fed Clod or a killed enemy | `core`, `game`, `rendering` | F1 | todo (needs design) | |
| F6 | GTA-style HUD: tokens top right, progress top left | `ui` | F2 | todo (needs design) | |
| F7 | Stars (HEAD): heat rises with level; raises troll and DMCA (takedown) rates | `core`, `game`, `ui` | F1, A3 | todo (needs design) | |
| F8 | Channel and DMCA (takedown) claims: briefed at the start, not built yet | `game`, `ui` | F7 | todo (needs design) | |

Note: A2 (spammable whip) is still the top priority in this list.

## Later

Adaptive drumming audio, takedown, announcement channel, raids, Vow Guy Easter egg, final art style.

## Dependency requests

Agents propose; the user decides and installs. Format: `package@version, task ID, why, alternatives considered (including no package).`

_None yet._

## Handoff notes

Format: `ID, date, what was done, what the next agent needs to know, open issues.`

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
