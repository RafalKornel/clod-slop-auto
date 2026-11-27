# TODO

Every open ticket, in one table. Shared by all agents. Each ticket has its own file in `tasks/`. Design: `GAME_DESIGN.md`, `ART_AUDIO.md`. Code rules: `ARCHITECTURE.md`.

Status and dependencies live only in this table. Do not spawn agents for a ticket until the user asks.

## Statuses

| Status | Meaning |
|---|---|
| `ready` | Fully specified. Can start once it has no dependencies left. |
| `needs info` | The idea is clear, but specific answers or values are missing. |
| `needs brainstorm` | The direction or design is still open. |
| `in progress` | Someone is working on it. |
| `blocked` | Cannot continue for an outside reason, given in the ticket. |

## Tickets

| ID | Ticket | Status | Depends on | Missing | Module | Owner |
|---|---|---|---|---|---|---|
| [10](tasks/10-flat-prices-per-level-for-desks-clods-and-tier-upgrades.md) | Flat prices per level for desks, Clods and tier upgrades | needs info | — | Meaning of "level", upgrade prices, start prices | `game`, `ui` |  |
| [11](tasks/11-critical-hits-for-every-action.md) | Critical hits for every action | needs info | — | Base numbers, `mod` inputs, roll rules | `core`, `game`, `rendering`, `audio` |  |
| [12](tasks/12-floating-number-size-follows-progression.md) | Floating number size follows progression | needs info | — | Baseline rule, size cap | `rendering`, `scenes`, `game` |  |
| [13](tasks/13-tutorial.md) | Tutorial | needs info | — | Format: first run, contextual hints or both | `ui`, `game`? |  |
| [14](tasks/14-whip-charge-attack.md) | Whip charge attack | needs info | 17 | Trigger, numbers, cost, look and sound | `core`, `game`, `rendering`, `audio` |  |
| [15](tasks/15-troll-levels.md) | Troll levels | needs info | — | Level count, stats, spawn rules | `core`, `game`, `physics`, `rendering` |  |
| [16](tasks/16-movement-speed.md) | Movement speed | needs info | 18 | Choose: speed, progression, upgrade or power-ups | `game`, `core` |  |
| [17](tasks/17-whip-look-feel-and-progression.md) | Whip look, feel and progression | needs brainstorm | — | The look; how stats combine with upgrades | `rendering`, `audio`; stats TBD |  |
| [18](tasks/18-brainstorm-direction.md) | Brainstorm: direction | needs brainstorm | 13, 17 | How the game plays | design |  |
| [20](tasks/20-power-ups.md) | Power-ups | needs brainstorm | 18 | Which power-ups, duration | `core`, `game`, `rendering` |  |
| [21](tasks/21-errands-git-servers-dmcas-more.md) | Errands (git servers, DMCAs, more) | needs brainstorm | 18 | Errand list and rules | design, then `core`, `game`, `rendering`, `ui` |  |
| [22](tasks/22-stars-heat.md) | Stars (heat) | needs brainstorm | 18 | Thresholds, effects, decay | `core`, `game`, `ui` |  |
| [23](tasks/23-channel-and-dmca-claims.md) | Channel and DMCA claims | needs brainstorm | 22 | Design, together with #21 | `game`, `ui` |  |
| [24](tasks/24-adaptive-drumming-audio.md) | Adaptive drumming audio | needs brainstorm | — | Layer design, beat combo | `audio` |  |
| [25](tasks/25-police-raids.md) | Police raids | needs brainstorm | — | Whole design | TBD |  |
| [26](tasks/26-takedown-notice-and-announcement-channel-remainder.md) | Takedown notice and announcement channel, remainder | needs brainstorm | 21, 23 | Scope left after #21 and #23 | TBD |  |
| [27](tasks/27-easter-eggs.md) | Easter eggs (all of `INSIDE_JOKES.md`), and `+1 FPS` pop-ups | needs info | — | Final list from the user, then beats and endings | `game`, `ui`, `rendering` |  |
| [28](tasks/28-final-art-style.md) | Final art style | needs brainstorm | — | Style, artist, budget | art |  |
| [30](tasks/30-headless-mode.md) | Headless mode: game over stdin and stdout for agents | needs info | — | Wire format, important-event list, how to run the bundle, MCP bridge scope | `engine`, new `headless`, `core` (protocol types, own ticket) |  |
| [31](tasks/31-motivation-rework-and-frenzy-mode.md) | Motivation rework: whip-level token yield, unplugged rate limit, frenzy mode at full motivation | needs info | 11 | Per-level token values, frenzy multipliers and duration, refresh rule, HUD and sound | `core`, `game`, `rendering`, `ui`? |  |
| [32](tasks/32-model-tier-swarm.md) | Model tiers: a swarm of smaller Claudes per Clod (own branch and build) | needs brainstorm | 31 (frenzy spawn option only) | Spawn rule (flat or frenzy-timed), model counts and yields, walk-around and flee values, sprite cap | `core`, `game`, `physics`, `rendering`, `ui`? |  |
| [33](tasks/33-remove-desk-collisions.md) | Remove collisions with desks | ready | — | Confirm: all movers or only Clods pass through desks; any collision kept for the player or whip | `physics` (`core` only if desk data changes) |  |
| [34](tasks/34-floating-number-layering-and-motivation-removal.md) | Floating number layering, and remove motivation floaters | ready | — | Confirm: where progress numbers sit in the stack | `rendering`, `scenes` |  |

## Handoff protocol

1. Take only a ticket that is `ready` and has no dependencies left.
2. Before starting, set it to `in progress` and fill in the owner.
3. Edit only the files or module listed for the ticket. Changes to shared contracts (`core`) need their own ticket.
4. Definition of done for code: type check, lint, tests and build all pass.
5. When finished, delete the ticket file and its row, remove its ID from other tickets' dependencies, and report the handoff note to the user.
6. If stuck, set `blocked`, say why in the ticket, and stop.
7. **Never install dependencies.** Only the user installs packages. Propose them under "Dependency requests" below and continue without them, or mark the ticket `blocked`.
8. Parallel agents must not edit the same file. **One coordinator updates this file and `tasks/`**; workers report their status and handoff note to it.

## Adding a ticket

Add a row to the table and a file `tasks/<ID>-<short-name>.md`. IDs are numbers: take the next one, starting from 30, and never reuse one, even after its ticket is removed. In prose, write a ticket as `#10`.

## Dependency requests

Agents propose; the user decides and installs. Format: `package@version, ticket ID, why, alternatives considered (including no package).`

_None yet._
