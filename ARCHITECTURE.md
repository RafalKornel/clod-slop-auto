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
4. `scenes` composes modules. `engine` runs scenes.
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

- Entities in `core/state` (`GameState`, `Office`, `Player`, `Clod`, `Troll`, `Shop`, `PortProgress`) are classes holding data and the behaviour that belongs to that object. Types with no behaviour (ids, unions, `Desk`, `DeskSpot`, `Tv`, `MaestroDesk`, `TrollSchedule`) stay plain types.
- They are immutable: a change returns a new instance. Never spread an instance (`{...troll}` loses its methods); use or add a method.
- Rules that need tuning, randomness, level data or events stay in `game` and `physics` and pass values into the methods.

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
