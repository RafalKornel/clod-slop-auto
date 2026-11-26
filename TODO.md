# TODO

Shared task list for all agents. Design: `GAME_DESIGN.md`, `ART_AUDIO.md`. Code rules: `ARCHITECTURE.md`.

## Handoff protocol

1. Take only a task whose status is `todo` and whose dependencies are all `done`.
2. Before starting, set status to `in progress` and fill in the owner.
3. Edit only the files or module listed for the task. Changes to shared contracts (`core`) need their own task.
4. Definition of done for code: type check, lint, tests and build all pass.
5. When finished, set `done` and add a handoff note at the bottom.
6. If stuck, set `blocked`, say why, and stop.
7. Parallel agents must not edit the same file. **One coordinator updates this file**; workers report their status and handoff note to it.

Statuses: `todo`, `in progress`, `blocked`, `done`.

## Phase R: asset research (not started, do not spawn until asked)

Brief research only: what tools and assets exist, and whether they are viable for **this prototype**.

| ID | Topic | Output file | Depends on | Status | Owner |
|---|---|---|---|---|---|
| R1 | AI-drawn pixel art | `docs/research/ai-pixel-art.md` | none | todo | |
| R2 | Placeholders and basic shapes | `docs/research/placeholders.md` | none | todo | |
| R3 | CC0 asset packs | `docs/research/cc0-packs.md` | none | todo | |
| R4 | AI image generation tools | `docs/research/ai-image-tools.md` | none | todo | |
| R5 | Generated sound effects | `docs/research/generated-sfx.md` | none | todo | |
| R6 | Recordings (sound libraries, own voice) | `docs/research/recordings.md` | none | todo | |
| R7 | Merge into one reference | `docs/RESEARCH.md` | R1–R6 | todo | |

R1–R6 can run in parallel, each writing only its own file.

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
| A2 | Initialise git, remove template demo code | none | todo | |
| A3 | Strict TypeScript, lint rules, test runner | A2 | todo | |
| A4 | Module skeleton and `core` contracts (state, actions, events) | A1, A3 | todo | |

## Phase B: modules (parallel after A4)

| ID | Task | Module | Depends on | Status | Owner |
|---|---|---|---|---|---|
| B1 | Fixed-timestep loop | `loop` | A4 | todo | |
| B2 | Movement and collisions | `physics` | A4 | todo | |
| B3 | Motivation, whip, tokens, Stage 1 progress | `game` | A4 | todo | |
| B4 | Keyboard and mouse actions | `input` | A4 | todo | |
| B5 | Placeholder shapes and sprites | `rendering`, `assets` | A4 | todo | |
| B6 | Placeholder sound effects (no drum layers) | `audio` | A4 | todo | |
| B7 | HUD: progress, tokens, buy a Clod | `ui` | A4 | todo | |

## Phase C: integration (sequential)

| ID | Task | Depends on | Status | Owner |
|---|---|---|---|---|
| C1 | Office scene and engine wiring | B1–B7 | todo | |
| C2 | Troll event | C1 | todo | |
| C3 | Playtest and tune: is whipping and juggling fun? | C2 | todo | |

## Later

Adaptive drumming audio, takedown, announcement channel, raids, stages 2–5, Vow Guy Easter egg, final art style.

## Handoff notes

Format: `ID, date, what was done, what the next agent needs to know, open issues.`

_None yet._
