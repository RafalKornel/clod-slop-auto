# TODO

Current status of all tasks. Shared by all agents. Ticket details are in `tasks/`, one file per phase. Design: `GAME_DESIGN.md`, `ART_AUDIO.md`. Code rules: `ARCHITECTURE.md`.

Lower phases are better defined and come first. Do not spawn agents for a task until the user asks.

## Handoff protocol

1. Take only a task whose status is `todo` and whose dependencies are all `done`.
2. Before starting, set status to `in progress` here and fill in the owner.
3. Edit only the files or module listed for the task. Changes to shared contracts (`core`) need their own task.
4. Definition of done for code: type check, lint, tests and build all pass.
5. When finished, set `done` here, move the row and the ticket to Done (`tasks/done.md`), and add a handoff note at the bottom of that file.
6. If stuck, set `blocked`, say why in the ticket, and stop.
7. **Never install dependencies.** Only the user installs packages. Propose them under "Dependency requests" below and continue without them, or mark the task `blocked`.
8. Parallel agents must not edit the same file. **One coordinator updates this file and `tasks/`**; workers report their status and handoff note to it.

Statuses: `todo` (ready), `needs design`, `needs brainstorm`, `in progress`, `blocked`, `done`.

## Phase 1: HUD and playtest fixes (playtest left)

Details: [`tasks/phase-1.md`](tasks/phase-1.md)

| ID | Task | Module | Depends on | Status | Owner |
|---|---|---|---|---|---|
| C3 | Playtest and tune: is whipping and juggling fun? | tuning files | none | blocked: needs a human playtest | |

## Phase 2: tokens and tiers (small decisions needed)

Details: [`tasks/phase-2.md`](tasks/phase-2.md)

| ID | Task | Module | Depends on | Status | Owner |
|---|---|---|---|---|---|
| J4 | Killing a troll yields tokens | `core`, `game`, `rendering`, `audio` | none | needs design | |
| J5 | Steady token income per Clod tier | `core`, `game` | none | needs design | |
| J6 | Flat prices per level for desks, Clods and tier upgrades | `game` (tuning, buy and upgrade rules), `ui` | none | needs design | |
| G1 | Tier visuals, unlocked by stage progress | `game`, `rendering`, `ui` | none | needs design | |
| I2 | Higher tiers hold more motivation, drain faster | `game`, `core`, `ui` | G1 | needs design | |

## Phase 3: game feel and onboarding (needs design)

Details: [`tasks/phase-3.md`](tasks/phase-3.md)

| ID | Task | Module | Depends on | Status | Owner |
|---|---|---|---|---|---|
| H1 | Critical hits for every action | `core`, `game`, `rendering`, `audio` | A3 | needs design | |
| I1 | Floating number size follows progression | `rendering`, `scenes`, `game` | G1 | needs design | |
| A8 | Whip look and feel | `rendering`, `audio` | A2 | needs design | |
| A5 | Tutorial | `ui`, `game`? | A1 | needs design | |

## Phase 4: chaos, enemies and movement (brainstorm and design)

Details: [`tasks/phase-4.md`](tasks/phase-4.md)

| ID | Task | Module | Depends on | Status | Owner |
|---|---|---|---|---|---|
| F1 | Brainstorm: direction and escape replacement | design | A5, A8 | needs brainstorm | |
| K1 | Troll levels | `core`, `game`, `physics`, `rendering` | none | needs design | |
| F3 | Stop the escape cascade | `game`, `core` | F1 | needs brainstorm | |
| F4 | Movement speed | `game`, `core` | F1 | needs design | |
| F5 | Power-ups | `core`, `game`, `rendering` | F1 | needs design | |

## Phase 5: errands and heat (needs brainstorm)

Details: [`tasks/phase-5.md`](tasks/phase-5.md)

| ID | Task | Module | Depends on | Status | Owner |
|---|---|---|---|---|---|
| K2 | Errands (fix git servers, fight DMCAs, more) | design, then `core`, `game`, `rendering`, `ui` | F1 | needs brainstorm | |
| F7 | Stars (heat) | `core`, `game`, `ui` | F1, A3 | needs brainstorm | |
| F8 | Channel and DMCA claims | `game`, `ui` | F7 | needs brainstorm | |

## Phase 6: whip charge attack (needs design, after A8)

Details: [`tasks/phase-6.md`](tasks/phase-6.md)

| ID | Task | Module | Depends on | Status | Owner |
|---|---|---|---|---|---|
| A10 | Whip charge attack: multi-spin, larger radius, more damage | `core`, `game`, `rendering`, `audio` | A8 | needs design | |

## Done

Details and handoff notes: [`tasks/done.md`](tasks/done.md). Earlier phases are in git history.

| ID | Task | Owner |
|---|---|---|
| J1 | Yellow tokens in a UI element | haiku agent (J1) |
| F6 | Progress in the HUD, top left | haiku agent (F6) |
| J2 | More compact desk layout | haiku agent (J2) |
| J3 | Rate limit duration by Clod tier | haiku agent (J3) |
| A9 | Troll attack animation | haiku agent (A9) |
| A1 | Interaction panel in a fixed corner | agent (A1) |
| A2 | Spammable whip | agent (A2) |
| A3 | Wider whip arc and whip upgrades | agent (A3) |
| A6 | Fleeing Clods | agent (A6) |
| A7 | Trolls repel the player | agent (A7) |
| F2 | Floating pop-ups and TV progress bar | |
| R1 | Core state as classes | agent (R1) |
| R2 | Generic enemies | coordinator |

## Backlog

Ideas without tickets: [`tasks/backlog.md`](tasks/backlog.md).

## Dependency requests

Agents propose; the user decides and installs. Format: `package@version, task ID, why, alternatives considered (including no package).`

_None yet._
