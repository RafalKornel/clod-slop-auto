# Architecture

> Status: confirmed 2026-11-26.

## Goals

- Modular code that is easy to navigate. No giant files.
- Game rules testable without a browser.
- Several agents can work on different modules without colliding.

## Proposed layout

```
src/
  core/       shared types, math, events (no dependencies)
  engine/     wires modules together, lifecycle
  loop/       fixed-timestep game loop
  physics/    collisions and movement
  game/       rules: motivation, whip, tokens, progress, events
  scenes/     office, menu: what exists and which systems run
  headless/   the game in Node: JSON Lines and MCP tools for agents (docs/HEADLESS.md)
  input/      keyboard and mouse mapped to game actions
  rendering/  draws the game state
  audio/      sound effects and adaptive drum layers
  ui/         React HUD and shop
  assets/     placeholder sprites and sounds
```

## Dependency rules

1. `core` imports nothing from other modules.
2. `loop`, `physics` and `game` import only `core`. They are pure: no DOM, canvas, audio or React.
3. `rendering`, `audio`, `input` and `ui` read state and send actions through types in `core`. They do not import each other.
4. `scenes` composes modules. `engine` runs scenes. `headless` drives a scene through `engine`'s simulation; only `headless/node` uses Node (checked by `tsconfig.headless.json`).
5. Each module exposes one public entry (`index.ts`). No deep imports from outside.
6. External libraries are wrapped inside the module that uses them.

## TypeScript rules

- `strict: true`, stated explicitly.
- Also: `noUncheckedIndexedAccess`, `exactOptionalPropertyTypes`, `noImplicitReturns`.
- No `any`.
- No `undefined` or optional properties in our own types. Model absence with discriminated unions, for example `{ kind: 'idle' } | { kind: 'working'; deskId: DeskId }`.
- If a library or built-in returns `undefined` (or forces `any`), narrow it at the module boundary so it goes no further.
- No non-null assertions (`!`) and no `as` casts to silence errors (`as const` is fine).
- Enforce with the compiler and Oxlint rules, not only by review.

## Game state

- Entities in `core/state` (`GameState`, `Office`, `Player`, `Clod`, `Enemy` and its subclasses such as `Troll`, `Shop`, `PortProgress`) are classes holding data and the behaviour that belongs to that object. Types with no behaviour (ids, unions, `Desk`, `DeskSpot`, `Tv`, `Jayson`, `DrumKit`, `TrollSchedule`) stay plain types.
- They are immutable: a change returns a new instance. Never spread an instance (`{...troll}` loses its methods); use or add a method.
- Rules that need tuning, randomness, level data or events stay in `game` and `physics` and pass values into the methods.

## Walls, openings and paths

- **One layout:** the house's walls, railings and openings are `HouseLayout` data in `core/house` (`APARTMENT_HOUSE` in `apartment-house.ts`). The office carries it (`Office.house`), set by `scenes`. Rendering draws `state.office.house` (`rendering/apartment`), physics collides with it, and `game` asks the office about it. `tools/apartment_preview.py` reads the same file. Rooms, floors, windows and furniture stay drawing-only in `rendering/apartment`.
- **What blocks:** `Office.wallRects()` are the wall pieces (with their post caps) and railing pieces left after cutting out the openings, plus the rooms still locked (`Office.lockedRooms`, set per level by `scenes`). The house never changes and a level only unlocks rooms, so an office upgrade never puts a wall on a body. Walls, railings and locked rooms block every body; furniture, desks and Jayson block nobody; the drum kit blocks only the player (`Office.solidRects()`). `Office.isClear`, `wallBetween` and `clearSpotNear` answer the wall questions for `game` (spawn points, where an enemy stands to spam).
- **Paths (`physics`):** a visibility graph, not a grid. For each body radius the walls are grown by the radius, and a path only turns at their corners (`nav-graph.ts`), so paths are any-angle and smooth without a smoothing pass. `find-path.ts` finds the shortest path: a Dijkstra from the goal over the corner points (`goal-field.ts`), then the cheapest corner the body can see. Graphs are cached per house, floor, locked rooms and radius, goal fields per goal, and the first corner per 8-unit square of floor; every cache holds pure results, so a run with the same seed replays the same. `pathCornerClearance` in `PhysicsTuning` is the only size value. `walkTowards` moves a body along the path; a straight line that is clear is used as before walls existed.
- **Who follows paths:** walking enemies (trolls to their Clod, DMCA agents to the TV), returning Clods and subagents. Roaming and fleeing bodies collide with walls (a fleeing Clod turns aside along a wall instead of standing pinned). The headless walker (`headless/control/navigate.ts`) uses `routeTo` from `physics` with the drum kit as a blocker too.

## Enemies

Enemies (`Enemy` in `core/state/enemy.ts`) are generic: a hostile figure with health that the whip can remove. By default an enemy targets and follows Clods, as trolls do. The DMCA agent targets the TV instead.

- **Core:** `Enemy` is an abstract base class with the data every enemy has and the transitions (`damaged`, `movedTo`, `walkTo`, `startSpamming`, `withSecondsUntilHit`, `startRoaming`, `roamedTo`, `walkToTv`, `standAtTv`). Its overridable behaviour is `engagePoint` (where to stand beside a Clod) and `hitClod` (what a hit does to a Clod: lowers its motivation by the given loss, down to 0).
- **Subclass:** `Troll extends Enemy` adds `variant` and `level`. A subclass sets `kind` (its name is added to `EnemyKind`), adds its own data, and implements `rebuild` so that transitions keep its fields. Use `instanceof` to reach a subclass's fields.
- **DMCA agent:** `DmcaAgent extends Enemy` adds `level` (1 to 4, set at spawn from the office level) and `stealTick`. The generic pursuit skips it. Its rules are `game/dmca-spawner.ts`, `game/dmca-arrival.ts` and `game/progress-steal.ts`; `game/near-tv.ts` decides when it blocks progress.
- **Game:** `game/enemies.ts` holds the generic rules: follow Clods, hit them on a timer while spamming, remove and damage enemies. `game/engage-spot.ts` keeps an enemy's `engagePoint` only where its body fits and no wall stands between it and the Clod, else turns it round the Clod, so no enemy spams through a wall. Spawning is per kind: `game/troll-spawner.ts` spawns trolls on a timer.
- **Tuning:** body values (radius, hit box, health, engage and arrival distances) are per kind in `tuning.enemies` (per level for trolls and DMCA agents), read through `game/enemy-tuning.ts`. Spawn limits, timing and level weights per office level are in `tuning.troll`; the DMCA agent's are in `tuning.dmca`.
- **Rendering and audio:** visuals are per kind (`rendering/enemy-figure.ts` dispatches with `instanceof`, a kind without its own figure gets a placeholder). The name and tooltip are in `rendering/names.ts` and `rendering/tooltip.ts`. The hit box is per kind in the render config. Sounds are per kind in `ENEMY_SOUNDS` (`audio/event-sounds.ts`).
- **Events:** enemy events carry `enemyId` and `enemyKind`, so audio and UI can react per kind.

To add an enemy type:
1. Add the kind to `EnemyKind` and write a subclass of `Enemy` in `core/state`, with its `rebuild`.
2. Add its body values to `tuning.enemies`, a case in `enemyTuning`, and a spawn rule if it should spawn (like `troll-spawner.ts`).
3. Add its figure (`rendering/`), its name and tooltip, its hit box and its sounds. The compiler lists each place that needs an entry.
4. Override `engagePoint` or `hitClod` only where the type behaves differently. Test overrides in `game/enemies.test.ts`.

## Dependencies

The user controls all dependencies and installs them personally. Agents never install, update or remove packages; they request them in `TODO.md`. Prefer the platform (Canvas 2D, Web Audio, DOM) over adding a package.

Current runtime: `react`, `react-dom`. Dev: Vite, TypeScript, Oxlint, Vitest. Nothing else is planned for the first playable.

## Testing

- Proposed runner: Vitest (check compatibility with the installed Vite when adding it).
- Tests sit next to the code: `whip.ts`, `whip.test.ts`.
- Required for `core`, `loop`, `physics` and `game`.
- Time and randomness are passed in, so tests are deterministic.
- `rendering` and `audio`: test the logic that decides what to draw or play; check the output by hand.

## Engine (decided 2026-11-26)

**Plain Canvas 2D**, no game library. Our own loop, physics and scenes; sprite animation lives in `rendering`. React only for HUD and shop.

Audio: Web Audio API inside `audio`. The first playable has simple sound effects only; the adaptive drum layers come later and will need precise scheduling.
