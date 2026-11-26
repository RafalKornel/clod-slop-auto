# TODO

Shared task list for all agents. Design: `GAME_DESIGN.md`, `ART_AUDIO.md`. Code rules: `ARCHITECTURE.md`.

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

## Phase R: asset research (not started, do not spawn until asked)

Brief research only: what tools and assets exist, and whether they are viable for **this prototype**.

| ID | Topic | Output file | Depends on | Status | Owner |
|---|---|---|---|---|---|
| R1 | AI-drawn pixel art | `docs/research/ai-pixel-art.md` | none | done | Sonnet agent |
| R2 | Placeholders and basic shapes | `docs/research/placeholders.md` | none | done | Sonnet agent |
| R3 | CC0 asset packs | `docs/research/cc0-packs.md` | none | done | Sonnet agent |
| R4 | AI image generation tools | `docs/research/ai-image-tools.md` | none | done | Sonnet agent |
| R5 | Generated sound effects | `docs/research/generated-sfx.md` | none | done | Sonnet agent |
| R6 | Recordings (sound libraries, own voice) | `docs/research/recordings.md` | none | done | Sonnet agent |
| R7 | Merge into one reference | `docs/RESEARCH.md` | R1–R6 | done | Claude (coordinator) |

| R8 | Free assets, verified on primary sources (art, UI, fonts, audio) | `docs/research/free-assets.md` | none | done | Sonnet agent |
| R9 | Pixel art generation tools, verified on primary sources | `docs/research/pixel-art-tools.md` | none | done | Sonnet agent |

R1–R6 can run in parallel, each writing only its own file. R8 and R9 are follow-ups with web search required; fold them into `docs/RESEARCH.md` when done.

Each report, about one page:

- Tools or assets found, with links
- Licence and cost
- Viability for the prototype: yes / partly / no, and why
- Effort to integrate
- Recommendation
- What could not be verified

(Links belong in research files only, never in the game.)

## Phase A: foundation (sequential)

| ID | Task | Depends on | Status | Owner |
|---|---|---|---|---|
| A1 | Confirm architecture and engine library | none | done | user + Claude |
| A2 | Initialise git, remove template demo code | none | done | Claude |
| A3 | Strict TypeScript, lint rules, test runner | A2 | done | Claude |
| A4 | Module skeleton and `core` contracts (state, actions, events) | A1, A3 | done | Claude |

## Phase B: modules (parallel after A4)

| ID | Task | Module | Depends on | Status | Owner |
|---|---|---|---|---|---|
| B1 | Fixed-timestep loop | `loop` | A4 | done | Sonnet agent |
| B2 | Movement and collisions | `physics` | A4 | done | Sonnet agent |
| B3 | Motivation, whip, tokens, Stage 1 progress | `game` | A4 | done | Sonnet agent |
| B4 | Keyboard and mouse actions | `input` | A4 | done | Sonnet agent |
| B5 | Placeholder shapes and sprites | `rendering`, `assets` | A4 | done | Sonnet agent |
| B6 | Placeholder sound effects (no drum layers) | `audio` | A4 | done | Sonnet agent |
| B7 | HUD: progress, tokens, buy a Clod | `ui` | A4 | done | Sonnet agent |

## Phase C: integration (sequential)

| ID | Task | Depends on | Status | Owner |
|---|---|---|---|---|
| C1 | Office scene and engine wiring | B1–B7 | done | Sonnet agent |
| C2 | Troll event | C1 | done | Sonnet agent |
| C3 | Playtest and tune: is whipping and juggling fun? | D1–D9 | todo | |

## Phase D: first playtest feedback (2026-11-26)

The user played C1–C2 and liked it overall (effects, textures). Changes requested, with decisions in `GAME_DESIGN.md` section 13a. C3 waits for this phase.

| ID | Task | Module | Depends on | Status | Owner |
|---|---|---|---|---|---|
| D1 | Contracts for phase D | `core` | C2 | done | Sonnet agent |
| D2 | Sweep whip and troll health | `game` (whip, trolls) | D1 | done | Sonnet agent |
| D3 | Interactions, subscription tiers, buying desks and Clods | `game` (shop, interaction, motivation, progress rates) | D2 | done | Sonnet agent |
| D4 | Stages 1–5, office levels, exponential costs | `game` (progress, office), `scenes` (level layouts) | D3 | done | Sonnet agent |
| D5 | World rendering: sweep arc, troll health bars, tooltips, TV, desk spots, interaction highlight | `rendering`, `assets` | D1 | in progress | Sonnet agent |
| D6 | In-world UI: prompts over interactables, expanded TV panel; remove Buy button | `ui` | D1 | in progress | Sonnet agent |
| D7 | Interact key and sweep aim | `input` | D1 | in progress | Sonnet agent |
| D8 | Sounds for new events | `audio` | D1 | in progress | Sonnet agent |
| D9 | Wire phase D (scene config, world-to-screen for `ui`) | `engine`, `scenes` | D2–D8 | done | Sonnet agent |
| D10 | ~~Whip buffer: queue one whip pressed during a swing~~ Superseded by E2 (cancel and restart instead of queue) | `core`, `game` | D9 | superseded | |

Run sequentially D1 → D9 (user decision).

### D1: Contracts for phase D (`core`)
- **Whip:** the swing becomes an arc sweep: aim angle, arc width, range, swing progress. Drop the single `target` point.
- **Troll:** add `health` and `maxHealth`, and a variant for the tooltip name (for example the "ETA??" guy or the "will it run on my old GPU?" guy). Consider a `clodId` on `walking` (C2 open issue).
- **Clod:** add a `SubscriptionTier`: `free | plus | pro | ultra`.
- **Office:**
  - `level`.
  - Desk spots: empty places where a desk can be bought.
  - A TV position.
  - The Maestro's desk, with a computer: it shows the tokens and is where the office is upgraded (replaces a separate upgrade spot). It is solid like other desks.
- **Interactables:** a pure helper in `core` that both `game` and `ui` use. It returns the nearest interactable in range of the player and what it offers: buy desk, buy Clod at an empty desk, upgrade a Clod's tier, view the TV, use the Maestro's desk (tokens and office upgrade).
- **Progress:** `StageId` for stages 1–5 with milestones from `GAME_DESIGN.md` section 5. Keep completion per stage.
- **Actions:**
  - `interact` (nearest, from the E key).
  - Explicit targeted actions for clicks: `buy-desk(spotId)`, `buy-clod(deskId)`, `upgrade-clod(clodId)` and `upgrade-office`.
  - Remove the untargeted `buy-clod`.
- **Events:**
  - `troll-hit` with the damage dealt.
  - `troll-defeated`.
  - `desk-purchased`, `clod-upgraded`, `office-upgraded` and `stage-started`.
  - More `purchase-rejected` reasons.
- **Ports:** `WorldToScreen` for `ui`, so it can place prompts over world objects without importing `rendering`.
- Update `System` field-ownership docs. Fix all compile errors in other modules with minimal stubs, so `npm run check` passes; the real behaviour comes in D2–D9.

### D2: Sweep whip and troll health (`game`)
- **Sweep:** the whip sweeps an arc in front of the player, aimed at the facing direction or the mouse. It covers everything from the player's body out to max range.
- **Hits:** it hits every Clod and troll in the arc. Clods follow the existing motivation rules, including rate limiting for over-whipped Clods. Trolls take damage.
- **Partial refill:** a whip hit restores only part of a Clod's motivation, about +0.2 to start, never to full in one hit. The player has to smash a Clod several times, and it should feel clicky and satisfying.
  - Tokens are paid per hit and scale with the motivation before the hit, so the first hits on a low Clod pay most.
  - Rework the B3 bands (below 0.7 refills to 1, 0.7–0.9 does nothing, 0.9 and above rate-limits) so smashing is not punished. For example, rate-limit only on hits at or near full motivation.
  - Tier effects from D3 can later scale the refill amount.
- **Troll health:** trolls have health, about 3 hits to start. At 0 they are removed (`troll-defeated`) and their Clod is freed.
- **Tuning:** all values go in `tuning.ts`. Replace the C2 "troll priority" rule.

### D3: Interactions, tiers and buying (`game`)
- **Interact:** resolve `interact` (nearest) and the targeted actions with the `core` helper. Purchases need the player in range.
- **Buying Clods:** a Clod is bought at an empty desk.
- **Buying desks:** a desk is bought at an empty desk spot of the current office level.
- **Subscription tiers:** Free → Plus → Pro → Ultra, upgraded per Clod. Each tier improves:
  - work speed,
  - motivation drain (slower),
  - rate limiting (higher threshold, shorter cooldown),
  - whip token payout.
- **Prices:** all prices grow exponentially. This is the player's main lever for progressing faster.

### D4: Stages 1–5, office levels, exponential costs (`game`, `scenes`)
- **Stages:** completing a stage starts the next one at once. Work needed and prices grow exponentially per stage.
- **Office upgrade:** completing a stage unlocks a paid office upgrade. The upgrade enlarges the room and adds more desk spots.
- **Layouts:** office level layouts are data from `scenes`, passed to `createGameSystem` as config, so `game` does not import `scenes`.

### D5: World rendering (`rendering`, `assets`)
- **Sweep effect:** a visible arc swing with a trail, replacing the leash and particle line.
- **Health bars:** above trolls.
- **Tooltips:** above Clods and trolls, but not the player. A Clod shows its name, tier and state; a troll shows its variant name.
- **TV:** a sprite with a small progress-bar preview on its screen.
- **Maestro's desk:** a desk with a computer whose screen shows the token count.
- **Desks:** empty desk spots are drawn as outlines. Office level visuals.
- **Highlight:** the nearest interactable is highlighted.
- **Bigger view and a follow camera:** on a 1080p laptop the game is drawn at about 2× zoom, because the whole room has to fit. Make it about 50% bigger, so 3× at 1080p:
  - Choose the zoom from the screen height, aiming for about 3× at 1080p and keeping whole numbers.
  - The camera follows the player, clamped so it never shows beyond the office walls. The whole room no longer has to fit on screen.
  - This is also needed for the bigger office levels in D4.
  - `screenToWorld` must follow the moving camera, and the D6 `WorldToScreen` port must use the same camera.

### D6: In-world UI (`ui`)
- **Remove:** the Buy-a-Clod HUD button and the HUD token counter. Tokens live on the Maestro's computer screen.
- **Prompts:** when the player is near an interactable, a prompt sits above it with the action and price, for example "Upgrade to Plus (40)", "Buy Clod (20)", "Buy desk", "Upgrade office". It is clickable and also shows the E key hint. It uses the `WorldToScreen` port.
- **TV panel:** near the TV, an expanded panel shows all stages, the current stage's completion and its milestones.
- **Maestro's desk panel:** near the Maestro's desk, a panel shows the tokens and the office upgrade (price, or what is needed to unlock it).
- **Old progress bar:** move the top-left progress bar into the TV, or keep it as a small HUD bar. Decide in D6 and note it.

### D7: Input (`input`)
- `E` sends `interact`.
- A click or `Space` sweeps the whip toward the pointer or the facing direction.

### D8: Audio (`audio`)
- Sounds for the sweep swish, troll hit, troll defeated, purchases, tier upgrade, office upgrade and stage start.

### D9: Wiring (`engine`, `scenes`)
- Pass the office level layouts and the new config to the game system.
- Give `ui` the `WorldToScreen` port.
- **Whip buffer (from D7):** in `game`, a whip pressed during the swing is queued, one at most, and fires when the swing ends. Clicks during the swing are not lost, so smashing feels responsive. It cannot be done in `input`.
- Hand-check list for the user.

## Phase E: second playtest feedback (2026-11-26)

Recorded only, not started. Do not spawn until the user asks. Decisions in `GAME_DESIGN.md` section 13b. Modules and order are a first guess; split into `core` contract tasks when planned.

| ID | Task | Module | Depends on | Status | Owner |
|---|---|---|---|---|---|
| E1 | Interaction panel in a fixed screen corner | `ui` | D9 | todo | |
| E2 | Spammable whip: cancel and restart mid-swing, progressive sweep hits | `core`, `game`, `rendering` | D9 | todo | |
| E3 | Wider whip arc, about 120–130° | `game` (tuning) | D9 | todo | |
| E4 | Whip upgrades: range, Clod refill, troll damage | `core`, `game`, `ui` | E2 | todo | |
| E5 | Tutorial explaining each part of the game | `ui`, `game`? | E1 | todo | |
| E6 | Idea: low-motivation Clods flee, chase and whip them back | `core`, `game`, `physics` | E2 | todo (needs design) | |
| E7 | Idea: trolls act on the player, for example push the Maestro away | `game`, `physics` | D9 | todo (needs design) | |
| E8 | Whip look and feel ("not really whipping") | `rendering`, `audio` | E2 | todo (needs design) | |

### E1: Interaction panel (`ui`)
- Prompts and panels (upgrade, buy, TV, Maestro's desk) overlap the health bars and tooltips above Clods and trolls.
- Only one interaction is active at a time, so show it in a fixed corner of the screen instead of above the world object. Keep the E key hint and clickability.

### E2: Spammable whip (high priority)
- The user wants it tactile: spamming the whip must work.
- Pressing whip during a swing ends the current swing at once and starts a new one. Targets that the rest of the old swing would have reached are not hit.
- This needs progressive hits: a target is hit when the sweep passes its angle, not all on the start step (D2 applies all hits on the first step). Each target is hit at most once per swing, so the swing needs a record of what it has hit, or the swept angle so far.
- Replaces the D10 queue.

### E3: Wider arc
- `arcWidth` is 1.6 rad (about 92°). Make it about 120–130° (about 2.1–2.3 rad).

### E4: Whip upgrades
- The whip is upgradable, like Clod tiers. Upgrades raise range, motivation refilled per Clod hit, and damage per troll hit.
- Where it is bought (the Maestro's desk?) and the price curve are open.

### E5: Tutorial
- The game is unreadable now. Explain each part: moving and whipping, motivation and slacking, rate limiting, trolls, buying desks and Clods, tiers, the TV and stages, the Maestro's desk, tokens and office upgrades.
- Format (step-by-step first run, contextual hints, or both) is open.

### E6: Fleeing Clods (idea)
- When a Clod's motivation gets too low, it leaves its desk and runs away. The player chases it and whips it until it goes back to work.
- Open: threshold, flee behaviour, hits needed, whether it replaces or adds to slacking.

### E7: Trolls and the player (idea)
- Trolls should interact with the Maestro, for example push him away. Open: when and how strong.

### E8: Whip look and feel
- The user says it is "not really whipping". Left for now; revisit after E2 and E3.

## Phase F: third vision feedback (2026-11-26)

Recorded only, not started. Do not spawn until the user asks. Decisions and open questions in `GAME_DESIGN.md` section 13c. The user wants a brainstorm to set the direction (Vampire Survivors style chaos) before any of these are planned or built.

| ID | Task | Module | Depends on | Status | Owner |
|---|---|---|---|---|---|
| F1 | Brainstorm: direction (Vampire Survivors style), and what the escape-at-zero replacement is | design | E1–E8 | todo (needs brainstorm) | |
| F2 | Floating pop-ups: `+3 T`, `+1%`, `+1 FPS`, with a continuous progress bar on the TV | `ui`, `rendering` | F1 | todo (needs design) | |
| F3 | Troll behaviour: stop the escape cascade; troll hits no longer pull Clods away | `game`, `core` | F1 | todo (needs design) | |
| F4 | Movement speed: increase, progression, upgrade or power-up (choose one) | `game` (tuning), `core` | F1 | todo (needs design) | |
| F5 | Power-ups: drop from a fully fed Clod or a killed enemy | `core`, `game`, `rendering` | F1 | todo (needs design) | |
| F6 | GTA-style HUD: tokens top right, progress top left | `ui` | F2 | todo (needs design) | |
| F7 | Stars (HEAD): heat rises with level; raises troll and DMCA (takedown) rates | `core`, `game`, `ui` | F1, E4 | todo (needs design) | |
| F8 | Channel and DMCA (takedown) claims: briefed at the start, not built yet | `game`, `ui` | F7 | todo (needs design) | |

Note: E2 (spammable whip) is still the top priority from phase E.

## Later

Adaptive drumming audio, takedown, announcement channel, raids, Vow Guy Easter egg, final art style.

- **R1–R6, 2026-11-26.** Six Sonnet agents wrote one report each in `docs/research/`. R2 used prior knowledge only (no web). OpenGameArt blocked automated fetches. Most terms and prices are unverified.
- **R7, 2026-11-26.** Merged into `docs/RESEARCH.md`. Conclusion: no new dependencies for the first playable; `zzfx` is the only optional candidate.
- **R8, R9, 2026-11-26.** Follow-up research with web search required. Results merged into `docs/RESEARCH.md`. Still no new dependencies; `@fontsource/pixelify-sans` is an optional alternative to self-hosting the font.

## Dependency requests

Agents propose; the user decides and installs. Format: `package@version, task ID, why, alternatives considered (including no package).`

_None yet._

## Handoff notes

Format: `ID, date, what was done, what the next agent needs to know, open issues.`

- **A1, 2026-11-26.** Engine is plain Canvas 2D. Adaptive drumming is postponed until after the first playable, so B6 covers simple sound effects only.
- **A2, 2026-11-26.** The repo already existed (commit "vite setup" on `master`). Removed the template demo code, assets and CSS. `src/main.tsx` now renders only a placeholder line.
- **A3, 2026-11-26.** Strict tsconfig with the flags from `ARCHITECTURE.md`. Oxlint now errors on `any`, non-null assertions, import cycles and `==`. Vitest 5 is configured in `vite.config.ts` for `src/**/*.test.ts` in a node environment. Run `npm run check` (typecheck, lint, tests, build) before marking any task done. Vitest was installed before the dependency rule; from now on only the user installs packages.
- **A4, 2026-11-26.** Added a folder with `index.ts` for every module (empty outside `core`) and the `core` contracts. `npm run check` passes. For B tasks:
  - Import only from `../core`. Contracts are in `src/core/contracts/`: `GameAction`, `GameEvent`, `System` (used by `physics` and `game`), `ActionSource`, `ActionSink`, `StateReader`, `ScreenToWorld`.
  - `System` documents which `GameState` fields `physics` and `game` may write.
  - Actions are per step. `input` returns held movement on every `takeActions()` call and one-off presses once.
  - `input` receives `ScreenToWorld` from `engine` for mouse aim, so it does not depend on `rendering`.
  - Tuning values (speeds, drain, whip range, prices) belong to the owning module. The shop price is exposed to `ui` as `state.shop.clodPrice`.
  - `loop`'s own interface is up to B1. There is no initial state or office layout yet (C1, `scenes`); B tasks build their own test data.
  - Open: module dependency rules are not enforced by lint (only import cycles are).
- **B1, 2026-11-26.** Fixed-timestep loop in `src/loop/`. `npm run check` passes.
  - Public API (`src/loop/index.ts`): `createGameLoop({ scheduler, callbacks: { step(stepSeconds), render(alpha) }, tuning })` returns `{ start, stop, pause, resume, status }`. `DEFAULT_LOOP_TUNING` is 1/60 s step with a 0.25 s per-frame clamp. `createAccumulator` is exported for reuse.
  - `FrameScheduler` is a port: `request(cb(timestampMs)) -> handle`, `cancel(handle)`. `engine` must supply the browser adapter around `requestAnimationFrame` (pass `performance.now`-style timestamps, which rAF already gives). `loop` has no DOM.
  - `step` gets the constant step length, so `engine` should build `StepInput.stepSeconds` from it. Use `render(alpha)` to interpolate drawing between the previous and current state.
  - Behaviour: the first frame after start or resume renders with zero steps. Paused time is never replayed. Frames longer than `maxFrameSeconds` are clamped, so a background tab cannot cause a burst of steps. `stop()` or `pause()` from inside `step` or `render` is safe.
  - Open: `engine` must keep the previous state itself if it wants interpolation; the loop only supplies `alpha`.
- **B4, 2026-11-26.** Keyboard and mouse action source in `src/input/`. Reviewed, no fixes needed. `npm run check` passes.
  - Public API (`src/input/index.ts`): `createInputState(screenToWorld)` returns an `ActionSource` (`takeActions()`) plus `keyDown`, `keyUp`, `mouseDown`, `releaseAll`. `bindInput(window, canvas, state)` attaches listeners and returns an unbind function. Binding constants are exported.
  - Bindings (by `KeyboardEvent.code`): WASD or arrows move; `Space` whips toward the facing direction; left-click whips at the pointer; `B` buys a Clod.
  - Behaviour: held movement is returned on every `takeActions()` call, normalised, omitted when net zero. Whip and buy fire once per press; auto-repeat is ignored; at most one `whip` per step (last aim wins). Mouse aim is converted with `screenToWorld` at click time. Window `blur` clears held keys. `preventDefault` only for bound keys.
  - C1: create the state with the engine's `ScreenToWorld`, call `bindInput(window, canvasEl, state)` once, pass `state` to the step, call unbind on teardown. Mouse listeners are on the canvas, key listeners on the window. `ui` buttons use `ActionSink`, not keys.
  - Open: no remapping; keys are not filtered when a text field has focus; no touch; no hold-to-auto-whip (deliberate, to avoid over-whipping). A movement tap shorter than one step produces no move.
- **B7, 2026-11-26.** HUD in `src/ui/`. Reviewed (fixed "1 tokens" pluralisation). `npm run check` passes.
  - Public API (`src/ui/index.ts`): `<Hud reader={StateReader} dispatch={ActionSink} />`, plus pure `deriveHud(state)` and `deriveBuyClodStatus(state)` with types `HudModel`, `ProgressView`, `ShopView`, `BuyClodStatus`.
  - Behaviour: top-left progress bar with stage label, percent, milestone ticks and "Next: <milestone>". Top-right token counter and "Buy a Clod (N tokens)" button, price from `state.shop.clodPrice`. A click dispatches `{ kind: 'buy-clod' }`. The button looks disabled (`aria-disabled`) when there is no free desk (`clods.length >= desks.length`) or not enough tokens, but stays clickable so `game` can emit `purchase-rejected`.
  - C1: mount `Hud` in a `position: relative` container over the canvas (the overlay is `pointer-events: none` except its panels). `StateReader.getState` must return a stable reference until the state changes and `subscribe` must fire on each change (`useSyncExternalStore`). `engine` queues `dispatch` actions for the next step.
  - Open: clickable-blocked vs truly disabled button. The free-desk rule duplicates what `game` enforces; keep them in sync. Clod motivation bars and alerts are not part of B7. Placeholder styling (system monospace, inline styles).
- **B6, 2026-11-26.** Placeholder sound effects in `src/audio/`, synthesised with Web Audio (no files, no new dependencies). Reviewed (envelope floor for exponential ramps, nodes disconnected on end). `npm run check` passes.
  - Public API (`src/audio/index.ts`): `createSfxPlayer({ output, now, volume, muted })` returns `{ handleEvents(events), setMuted, isMuted, setVolume, volume, unlock }`. `createWebAudioOutput(() => new AudioContext())` is the browser adapter for the `SoundOutput` port. `attachUnlockOnGesture(target, unlock)` returns a detach function. `soundForEvent` and `SOUND_RECIPES` are exported.
  - Behaviour: every `GameEvent` kind maps to one sound (exhaustive switch, so a new event kind fails to compile until mapped). Each sound has its own cooldown, so bursts are throttled. Muted or zero volume plays nothing. The `AudioContext` is created on the first gesture; sounds before that are dropped.
  - C1: create the output and player once, call `attachUnlockOnGesture(window, player.unlock)`, pass `now: () => performance.now() / 1000`, and call `player.handleEvents(events)` with each step's events. A mute toggle can go through `setMuted`.
  - Open: sounds are tuned by code, not by ear; needs a browser hand-check. No sounds yet for slacking-ended, troll chat spam, raids or sirens (no events for them in `core`). `clod-whipped` ignores `tokensEarned`. `web-audio-output.ts` is untested (needs a browser). Safari's `interrupted` context state is not handled.
- **B2, 2026-11-26.** Movement and collisions in `src/physics/`. Reviewed (tuning parameter made required). `npm run check` passes.
  - Public API (`src/physics/index.ts`): `createPhysicsSystem(tuning)` returns a `System`. Pass `DEFAULT_PHYSICS_TUNING` = `{ playerSpeed: 160, trollSpeed: 70, arrivalDistance: 2, maxSubstepRadiusFraction: 0.5 }` (world units per second).
  - Behaviour: sums the step's `move` actions and normalises above length 1. Moves the player circle inside `office.bounds`, blocked by `desks[].bounds`, sliding along walls and desks; sub-steps so there is no tunnelling; pushes out a player that starts inside a desk. Sets `facing` (dominant axis, diagonals pick left/right, kept when idle) and `motion` (`walking` while there is input, even when blocked). `walking` trolls move straight toward `target` at `trollSpeed`, ignore desks, stay in bounds, stop within `arrivalDistance`. Writes only `player.position/facing/motion` and `trolls[].position`; never changes `troll.activity`; emits no events.
  - C1: run `physics` before `game` so `game` sees fresh positions. `game` must detect troll arrival (distance to `target` ≤ `arrivalDistance`) and switch the troll to `spamming` (C2). The initial state needs `player.radius`, and the spawn must not overlap a desk. Troll targets must be at least one troll radius from walls, or the troll never arrives.
  - Open: no player-vs-troll collision, no whip-swing slowdown or knockback, trolls pass through desks.
- **B3, 2026-11-26.** Rules for `game` in `src/game/`. Reviewed (tuning parameter made required, `null` instead of `undefined`, price growth without float noise). `npm run check` passes.
  - Public API (`src/game/index.ts`): `createGameSystem(tuning)` returns a `System`; pass `DEFAULT_GAME_TUNING` (type `GameTuning`, all values in `src/game/tuning.ts`). Helpers `whipTarget(state, aim, range)` and `tokensForWhip(motivation, maxTokens)` are exported for `ui` and `rendering`.
  - Rule order per step: shop, whip, motivation, progress.
  - Whip: accepted only while `player.whip` is `ready`; swings for 0.35 s (also the cooldown) and emits `whip-cracked`. Target is `position + facing * 56`, or the aimed point clamped to range 56. Hits the one Clod whose desk seat is nearest the target, within 28 units. Below 0.7 motivation: restored to 1, slacking becomes working, pays `round(10 * (1 - m))` tokens, emits `clod-whipped`. 0.7–0.9: nothing. 0.9 or above: rate-limited for 3 s (`clod-rate-limited`), then back to working at 0.5. A rate-limited Clod ignores the whip.
  - Motivation: working and distracted Clods drain 0.08/s. A working Clod at 0 becomes `slacking` and emits `clod-started-slacking` once.
  - Progress: `completion += workingClods * 0.004 * dt` (one Clod ≈ 250 s), clamped to 1. `milestone-reached` fires for every threshold crossed, `stage-completed` once.
  - Shop: `buy-clod` takes the first free desk and charges `shop.clodPrice`; the price then grows ×1.5 (rounded, at least +1). Rejections emit `purchase-rejected` with `no-free-desk` or `not-enough-tokens`. New Clods get `clod-${nextEntityNumber}`.
  - C1: initial state needs `office.desks`, one Clod at a desk, tokens 0, a starting `shop.clodPrice` (20 works) and `nextEntityNumber` above existing ids. Desks must be within about 84 units of where the player can stand. Pass `stepSeconds` and `random` in `StepInput` (`random` is unused until C2). `testing.ts` has test-only state builders.
  - Open: distracted Clods and the troll schedule are untouched (C2); a distracted Clod at 0 never slacks, and whipping it does not clear the distraction. Nothing happens after Stage 1 completes. Over-whip rate limiting is implemented although the design marks it as a suggestion. No combo or beat bonus. All numbers untuned (C3).
- **B5, 2026-11-26.** Placeholder rendering in `src/rendering/` and pixel-grid sprites in `src/assets/`. Reviewed (no bugs; removed an unused colour). `npm run check` passes.
  - Public API: `createRenderer(createCanvasSurface(canvas))` returns `{ render(frame), camera(), screenToWorld }`, with `RenderFrame = { previous, current, alpha, timeSeconds }`. `DrawingSurface` is the Canvas 2D port (only `canvas-surface.ts` touches the DOM). `buildDrawList(state, t)` is the pure what-to-draw list. `fitCamera`, `worldToScreen`, `screenToWorld` are the transforms. `assets` exposes `SpriteId` and `getSpriteImage(id)`.
  - Behaviour: the office plus a 32-unit wall margin is centred in the canvas, with whole-number zoom at 1× or above; devicePixelRatio is handled in the adapter. Only player and troll positions are interpolated. Figures are y-sorted; overlays (motivation bars green/amber/red, labels `zZ` / `!` / `Ns`, troll `@#!?`, whip line while swinging) draw on top. Eight 12×12 sprites defined as text rows. Clods are 36 units square at their desk seat; player and trolls are 3.2 × radius (constants in `palette.ts`).
  - C1: `engine` must keep the previous state and pass `renderer.screenToWorld` to `input` (valid after the first `render`; identity camera before). The canvas must be sized by CSS. The first frame can pass the same state as `previous` and `current`. `timeSeconds` is cosmetic only.
  - Open: `core` has no Clod size, whip duration or clock. No event-driven feedback (flashes, particles) yet; it would need an event feed into `render`. Text uses bold monospace. Pixel snapping is in CSS pixels, so edges may look soft at fractional devicePixelRatio.
- **C1, 2026-11-26.** Office scene in `src/scenes/`, engine wiring in `src/engine/`, app shell in `src/GameView.tsx` and `src/main.tsx`. Reviewed (no fixes needed). `npm run check` passes. Not yet checked in a browser.
  - Public API: `scenes` exports `createOfficeScene()` → `{ initialState, step: System }`, plus `createOfficeState()` and `chainSystems(systems)`. `engine` exports `createEngine(canvas, window)` → `{ reader, dispatch, start, teardown }`, plus pure `createSimulation`, `createStateStore`, `createActionQueue`.
  - Layout: office 640×360, entrance (320, 344). 4 desks 48×32 at top y=100, centres x = 120/240/360/480, seat at desk centre. `clod-1` at `desk-1` with motivation 0.6. Tokens 0, `clodPrice` 20, `nextEntityNumber` 2. Player radius 10 spawns at (320, 250) facing up. `trollSchedule.secondsUntilNext` 30, unused.
  - Behaviour: physics then game, events concatenated. Each step drains `input.takeActions()` plus HUD-dispatched actions, passes `Math.random` and the step length, sends events to `sfx.handleEvents`. Engine keeps previous/current state for interpolation. State store notifies only on reference change (the HUD re-renders every step). `teardown()` is idempotent; `GameView` creates the engine in `useEffect`, so StrictMode double mount is safe.
  - C2: add the troll system to the array in `createOfficeScene`. Troll spawn, arrival and activity changes belong in `game` (only `game` writes `trolls[].activity`). `GameState` has no clock; `trollSchedule` is the only timer.
  - Open: no browser hand-check yet (render, controls, audio unlock, canvas resize). No pause on hidden tab, no mute toggle, AudioContext not closed on teardown.
- **C2, 2026-11-26.** Troll event in `src/game/trolls.ts`, wired into `createGameSystem`. Reviewed (no fixes needed). `npm run check` passes (176 tests). Not yet checked in a browser.
  - Public API: `createGameSystem` unchanged. `trolls.ts` exports `createTrollRule(tuning)`, `removeTroll(state, trollId)`, `nearestTrollInReach(state, target, hitRadius)`.
  - Rule order per step: shop, whip, trolls, motivation, progress.
  - Tuning (`DEFAULT_GAME_TUNING.troll`): first troll at 20 s (scene), then every 25–45 s (random), cap 2, one troll per Clod, radius 10, arrival distance 3 (must stay ≥ physics' 2), desk gap 6. Distracted Clods drain ×2 (0.16/s).
  - Behaviour: spawns at `office.entrance` and walks to a spot just below an unclaimed Clod's desk (y=148 in the C1 layout). On arrival it spams the nearest free Clod (`troll-arrived`), or is removed if there is none. Spammed working Clods become `distracted`: no progress, double drain, `slacking` at 0 (fixes the B3 stuck case). A whip within 28 of a troll removes it (`troll-removed`) and takes priority over Clods; the Clod goes back to working. Whipping a distracted Clod restores motivation and pays tokens but it stays distracted. Orphaned trolls and Clods are cleaned up.
  - Open: over-whipping a distracted Clod replaces `distracted` with `rate-limited`, and the troll re-distracts it after the cooldown. A walking troll's target Clod is inferred from its target position (a `clodId` on `walking` would need a `core` change). Trolls pass through desks and the player. No HUD alert for trolls.
- **D1, 2026-11-26.** Phase D contracts in `src/core/`, with minimal stubs elsewhere. Reviewed (no fixes needed). `npm run check` passes (198 tests).
  - **Whip:** `ready | swinging{ aimAngle, arcWidth, range, progress }`. Angle in radians, 0 points right, positive turns down. Progress runs 0..1. There is no record of what a swing already hit, so hits apply on the step the swing starts unless D2 adds a field.
  - **Troll:** `variant` (`eta-guy | old-gpu-guy | fake-download-guy`), `health`, `maxHealth`. `walking` now carries `clodId`.
  - **Clod:** `tier: SubscriptionTier` (`free | plus | pro | ultra`). `core/tiers.ts` has `TIER_ORDER` and `nextTier`. No `Clod.name` and no variant display names yet; D5/D6 derive them, or add a small `core` helper if both need it.
  - **Office:** `level`, `desks`, `deskSpots` (`{ id: 'spot-N', bounds, seat }`), `tv { bounds }` (not solid), `maestroDesk { bounds }` (solid in physics). Buying a spot replaces it with a `Desk` with the same bounds and seat.
  - **Shop:** `clodPrice`, `deskPrice`, `tierUpgradePrices` per upgradable tier, `officeUpgrade: locked | available{ price } | max-level`, `unlockedOfficeLevel`. `game` keeps the last two consistent.
  - **Progress:** five `StageId`s, `PortProgress = { stage, completion, completedStages }`, 20 milestones. `core/stages.ts` has `STAGE_ORDER`, `STAGE_NAMES`, `nextStage`, `stageStatus`.
  - **Interactables:** in `core/interactables.ts`, `listInteractables`, `nearestInteractable(state, range)` (inclusive, from player centre to nearest point of bounds), `offerFor` (an action, or `view tv`, which `game` ignores) and `promptAnchor`.
  - **Actions:** `move | whip | interact | buy-desk{spotId} | buy-clod{deskId} | upgrade-clod{clodId} | upgrade-office`.
  - **Events:** `whip-cracked{aimAngle}`, `troll-hit`, `troll-defeated`, `desk-purchased`, `clod-upgraded`, `office-upgraded`, `stage-started`. `troll-removed` is kept for a troll that leaves undefeated. `PurchaseRejection` gains `out-of-range`, `desk-occupied`, `unknown-*`, `tier-maxed`, `office-upgrade-locked`, `office-max-level`.
  - **Port:** `WorldToScreen` (world → CSS px relative to the canvas, live camera).
  - Stubs left for D2–D9 are marked `// D2:` … `// D8:`. Highlights:
    - Whip still point-hit and removes trolls at once.
    - Shop only handles `buy-clod` without a range check.
    - Progress does not start the next stage and may re-emit `stage-completed`.
    - Layout is still single-level (TV at the top, Maestro's desk bottom-left).
    - Rendering draws the whip as a line.
    - HUD Buy button buys at the first free desk.
    - `KeyE` sends `interact` (B removed).
    - New events map to existing sounds.
- **D2, 2026-11-26.** Sweep whip, partial refill and troll health in `src/game/` (`arc.ts`, `clod-hit.ts`, `troll-variants.ts`). Reviewed (end-to-end troll test made precise). `npm run check` passes.
  - **Sweep:** a whip starts a swing and applies all hits on that step. The hit zone is a sector from the player's centre out to `range` 56, with `arcWidth` 1.6 rad. Clods are circles of radius 6 at their seat; trolls are their own circle. Everything in the sector is hit, Clods first, then trolls. There is no line-of-sight check. Facing angles: right 0, down π/2, left π, up −π/2. `aimAngle(state, aim)` is exported. The next swing is allowed after `swingSeconds` 0.35.
  - **Clod hit (`hitClod`):** a rate-limited Clod ignores the hit. A hit at motivation ≥ 0.98 rate-limits the Clod for 3 s and pays nothing. Otherwise motivation goes up by 0.2 (capped at 1) and the hit pays `max(1, round(10·(1−m)))`, so five hits from 0 pay 10, 8, 6, 4, 2. A slacking Clod goes back to working; a distracted one stays distracted.
  - **Trolls:** max health 3, 1 damage per hit. Each hit emits `troll-hit`; at 0, `troll-defeated` and the Clod is freed. `troll-removed` is only for other exits. The variant is random; the troll timer always draws `random` 3 times.
  - **D3:** put per-tier refill and payout into `hitClod`, which takes `GameTuning['whip']`.
  - **D5:** draw the sweep from `Whip.swinging.progress`, and drive hit flashes from events.
- **D3, 2026-11-26.** Interactions, tiers and buying in `src/game/` (`interaction.ts`, `prices.ts`, `purchase.ts`, `buy-clod.ts`, `buy-desk.ts`, `upgrade-clod.ts`, `upgrade-office.ts`; `shop.ts` dispatches). Reviewed (no fixes needed). `npm run check` passes (257 tests).
  - **Interaction:** `interact` resolves against the current state with `nearestInteractable(state, tuning.interaction.range = 48)` and `offerFor`; TV or nothing in range does nothing.
    - Purchase checks run in this order: target exists, in range (same math as `core`), desk occupied or tier maxed, tokens.
    - Range is checked against: the Clod's desk for `upgrade-clod`, the empty desk for `buy-clod`, the spot for `buy-desk`, the Maestro's desk for `upgrade-office`.
    - Several actions in one step fold over the state.
  - **Buying:** `buy-clod` creates a Free Clod with motivation 0.6. `buy-desk` turns the spot into `desk-${nextEntityNumber}`. All entity ids come from `nextEntityNumber`.
  - **Tiers (`tuning.tiers`):**

    | Tier | Work speed | Drain | Refill per hit | Rate-limit from | Rate-limit seconds | Tokens |
    |---|---|---|---|---|---|---|
    | Free | 1 | ×1 | 0.2 | 0.98 | 3 | ×1 |
    | Plus | 1.5 | ×0.8 | 0.25 | 0.985 | 2.5 | ×1.5 |
    | Pro | 2.25 | ×0.6 | 0.3 | 0.99 | 2 | ×2.25 |
    | Ultra | 3.5 | ×0.4 | 0.4 | 1.0 | 1 | ×3.5 |

    These feed `hitClod`, motivation drain (×2 when distracted) and progress (the sum of `workSpeed` over working Clods).
  - **Prices:** starting prices are in `office-layout.ts`: Clod 20, desk 30, tier upgrades 40 / 120 / 360 from Free / Plus / Pro. Growth per purchase is in `tuning.shop`: Clod ×1.5, desk ×1.6, tier ×1.4 per from-tier, rounded, at least +1. `state.shop` always holds every current price.
  - **Level-1 layout:** 2 desks (`desk-1` with `clod-1`, `desk-2`) and 4 spots (`spot-3` to `spot-6`). Row 1 is at top 100 (x 120/240/360/480), row 2 at top 190 (x 120/240). `nextEntityNumber` 7. The layout is plain data (`LEVEL_1_DESKS`, `LEVEL_1_DESK_SPOTS`).
  - **D4:**
    - Write `shop.officeUpgrade` and `unlockedOfficeLevel`.
    - Implement the `available` branch in `upgrade-office.ts`.
    - Start the next stage (`// D4:` in `progress.ts`).
    - Add stage-based price scaling.
    - Pass layouts as config.
  - **D5/D6:** the interaction range is a `game` tuning value. `ui` and `rendering` need it passed in (via `engine`/`scenes`), not hard-coded. The next-tier price is `shop.tierUpgradePrices[clod.tier]`.
  - **Open:** tier numbers untuned. The HUD Buy button now always gets rejected (D6 removes it).
- **D4, 2026-11-26.** Stages 1–5 and office levels in `src/game/` (`office-levels.ts`, `office-offer.ts`) and `src/scenes/` (`office-levels.ts` data, `desk-place.ts`). Reviewed (initial `officeUpgrade` now goes through `withOfficeOffer`). `npm run check` passes (321 tests).
  - **API:** `createGameSystem(tuning, levels)`. `scenes` exports `OFFICE_LEVELS`, already wired in `createOfficeScene`. `game` exports `applyOfficeLevel`, `officeUpgradePrice`, `withOfficeOffer`.
  - **Stage work:** `tuning.progress.stageWork` is 1 / 2.5 / 6 / 15 / 40, so one Free Clod takes 250 / 625 / 1500 / 3750 / 10000 s. Divide by the sum of the work speeds.
  - **Stage completion:** a completing step emits milestones, then `stage-completed`, then `stage-started{next}`, each once. The next stage starts at 0. After `master-race` nothing more fires. The win state is `completedStages.length === 5` (no flag, no event).
  - **Office:**
    - Completing stage k unlocks level k+1 (capped at 5).
    - `withOfficeOffer` is the only writer of `shop.officeUpgrade`.
    - The price to reach level L is 150·3^(L−2): 150 / 450 / 1350 / 4050.
    - `upgrade-office` checks range, then locked or max level, then tokens. It then applies the next layout and emits `office-upgraded`.
    - Rooms only grow and nothing existing moves.
  - **Levels:**

    | Level | Room | Desk slots | Entrance |
    |---|---|---|---|
    | 1 | 640×360 | 6 | (320,344) |
    | 2 | 800×360 | 10 | (400,344) |
    | 3 | 800×450 | 14 | (400,434) |
    | 4 | 960×450 | 18 | (480,434) |
    | 5 | 960×540 | 23 | (480,524) |

    Desk slots are desks plus spots. Desks sit on a grid: columns at centre x 120 + 120n, rows at top 100 / 190 / 280 / 370. A flood-fill test checks every level is playable.
  - **Purchase prices:** no stage multiplier on purchase prices (no double scaling).
  - **D5:** the follow camera must read the live `office.bounds`.
  - **D6:** show `shop.officeUpgrade` at the Maestro's desk (`locked` means finish the stage first). The TV panel uses `completedStages` and `stageStatus`.
  - **Open:** numbers untuned. No victory screen.
- **D5, 2026-11-26.** World rendering in `src/rendering/`: `sweep.ts`, `tooltip.ts`, `names.ts`, `troll-bar.ts`, `tv.ts`, `maestro-desk.ts`, `desk-spots.ts`, `highlight.ts`, `render-config.ts` and others. Reviewed: zoom capped for narrow windows, centring offset rounded, sweep drawn at full range to match hits. `npm run check` passes. Not checked in a browser.
  - **API:**
    - `createRenderer(surface, { interactionRange })`. `engine.ts` currently passes `DEFAULT_GAME_TUNING.interaction.range`.
    - The renderer exposes `worldToScreen` (the `core` port) and `screenToWorld`, both using the last drawn camera.
    - `buildDrawList(state, t, config)`.
    - `DrawingSurface.fillWedge` is new.
  - **Camera:**
    - Zoom is `chooseZoom({width, height})`: about height/320, capped so at least 240 world units fit across. That gives 3× at 950–1080 px.
    - `followCamera` tracks the interpolated player, clamps to the live `office.bounds` plus a 32-unit wall margin, and centres any axis where the room is smaller than the view. Offsets are whole pixels.
  - **Visuals:**
    - The sweep is wedge slices with a leading edge, at full range, matching `game/arc.ts`.
    - Troll health bars.
    - Tooltips appear only within 80 units of the player: "Clod #N" with tier and state, or the troll's variant name.
    - The TV shows the stage name and a bar. The Maestro's desk screen shows tokens (`12k` style).
    - Desk spots are ghost fills with dashed outlines.
    - The floor tint changes with office level.
    - The nearest interactable blinks with an outline.
  - **D6:** use `renderer.worldToScreen` with `core` `promptAnchor`.
  - **D9:** pass the interaction range from config and give `ui` the `worldToScreen`.
  - **Open:** no hit flash (rendering gets no events). Text widths are estimated. Floor tints untuned.
- **D6, 2026-11-26.** In-world UI in `src/ui/`: `prompt-model.ts`, `tv-model.ts` and `placement.ts` (pure, tested), plus `PlacedPanel`, `ActionButton`, `TvPanel` and `Hud`. Reviewed: buttons can no longer keep focus, so Space/Enter can't re-fire a purchase. `npm run check` passes. Not checked in a browser.
  - **Hud props:** `{ reader, dispatch, worldToScreen, interactionRange }`. `engine` exposes both new values as a minimal pass-through, still `DEFAULT_GAME_TUNING`.
  - **Removed:** the Buy button, the token counter and the HUD progress bar. Progress lives on the TV only. If that leaves the player blind, a small HUD bar can come back.
  - **Prompts:** the nearest interactable gets a prompt above its `promptAnchor`. Unaffordable rows are dimmed but stay clickable.
    - Clod: "Upgrade to <tier> (price)", or "Max tier" at Ultra.
    - Empty desk: "Buy Clod (price)".
    - Desk spot: "Buy desk (price)".
    - Maestro's desk: "Tokens: N", plus an office row: "Upgrade office to level N (price)", "Finish <stage> to unlock", or "Office maxed".
  - **TV panel:** all stages ([x] done, [>] current, [ ] locked), a completion bar and the current stage's milestones.
  - **Panels:** each panel stops pointer and mouse events, so a click never whips, and buttons never take focus. Panels are clamped to the overlay.
  - **Open:**
    - Panels reposition on simulation steps, not on render frames, so they may lag the camera by about a frame.
    - Labels don't wrap.
    - Placeholder styling.
- **D7, 2026-11-26.** Input in `src/input/`: pure `dom-handlers.ts` plus a thin `dom-binding.ts`. Reviewed: non-text `<input>` types no longer count as text fields. `npm run check` passes.
  - **Bindings:** `E` sends `interact` once per press (no auto-repeat, at most one per step). `Space` whips toward facing. Left click whips at the pointer (`screenToWorld` at click time). Presses in one step merge into one whip; the last aim wins.
  - **Text fields:** while typing in an input, textarea, select or contenteditable, key presses are ignored and not `preventDefault`ed. Key releases and blur always go through.
  - **Buffering:** none in `input`. A click during a swing is dropped by `game`; added to D9 as a game-side buffer.
  - **Open:** bound keys with Ctrl/Meta/Alt are still `preventDefault`ed, so for example Ctrl+D is swallowed. Same as B4.
- **D8, 2026-11-26.** Sounds in `src/audio/`: `sound-cue.ts`, `pitch-shift.ts`, and new recipes. Reviewed:
  - pitch ceiling set to 10 tokens;
  - rejection mapping made exhaustive;
  - non-finite pitch guarded;
  - smack and troll-hit levels lowered.

  `npm run check` passes (394 tests). Not checked by ear.
  - **Mapping:**
    - `whip-cracked` → `whip-swish` (quiet, 0.12 s cooldown).
    - `clod-whipped` → `clod-smack` (0.08 s cooldown). Pitch is 1 + 0.5·clamp(tokens/10).
    - `troll-hit` → thud and squeak. `troll-defeated` → pop and poof.
    - `clod-purchased` → arpeggio. `desk-purchased` → clunk and ching. `clod-upgraded` → rising arpeggio. `office-upgraded` → fanfare. `stage-started` → jingle.
    - `purchase-rejected` → buzzer for not enough tokens, a double tick for other reasons.
  - **Burst rule:** in one `handleEvents` call each sound plays at most once, at the highest pitch. One sweep hitting several Clods plays one smack.
  - **Open:** levels and timbres are tuned in code only.
- **D9, 2026-11-26.** Wiring and smoke test. Reviewed: the game system now uses `config` as its single source. `npm run check` passes (395 tests). Not checked in a browser.
  - **Scene config:** `createOfficeScene().config = { tuning, levels, interactionRange }`. `engine` takes the interaction range from it, not from `DEFAULT_GAME_TUNING`. `Engine.worldToScreen` comes from the renderer's live camera.
  - **Smoke test:** `src/scenes/office-playthrough.test.ts` is a seeded, scripted ~5-minute run that takes about 1.5 s. It covers: buying a Clod and a desk, a tier upgrade, a troll defeat, stage 1 completing and stage 2 starting, and the office upgrade to level 2. Invariants are checked every step. Stage completion and the tokens for the office upgrade are patched in, not earned.
  - **No markers left:** no `// D…:` markers remain.
  - **Whip buffer:** not done; it needs a `Whip` field in `core`. Moved to D10: queue the latest aim while swinging, fire it on the first ready step, and drop presses made more than ~0.2 s before the swing ends.
