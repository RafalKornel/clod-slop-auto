# TODO

Every open ticket, in one table. Shared by all agents. Each ticket has its own file in `tasks/ready/` or `tasks/backlog/`. Design: `GAME_DESIGN.md`, `ART_AUDIO.md`. Code rules: `ARCHITECTURE.md`.

Status and dependencies live only in this table. Do not spawn agents for a ticket until the user asks.

## Statuses

| Status | Meaning |
|---|---|
| `ready` | Ready to develop. Can start once it has no dependencies left. |
| `backlog` | Not ready. The `Missing` column says what is still needed. |
| `in progress` | Someone is working on it. |
| `blocked` | Cannot continue for an outside reason, given in the ticket. |

## Ready to develop

| ID | Ticket | Status | Depends on | Missing | Module | Owner |
|---|---|---|---|---|---|---|
| [44](tasks/ready/44-rebalance-levels-token-curve.md) | Rebalance: levels with sub-levels, tokens from tens to trillions | in progress | 13 | User playtest of the new numbers; tutorial (#13) | `core`, `game`, `ui`, design | Claude (rebalance) |
| [50](tasks/ready/50-drum-kit-pupil.md) | Pupil at the drum kit (whippable, no reward) | ready | — | Name chosen: Andre (check it is different enough from the film's name) | `rendering`, `game` |  |
| [51](tasks/ready/51-top-right-hud-overhaul.md) | Top-right HUD overhaul: unified style, two modes, DMCA progress, short actions | in progress | — | Plain-style look; tutorial copy goes to #13 | `ui`, `game` (data) | Claude (hud-51) |
| [52](tasks/ready/52-hover-outline-and-status-overlays.md) | Hover outline instead of box; damage and frenzy as overlays | ready | — | Outline and overlay colours | `rendering` |  |
| [53](tasks/ready/53-whip-and-attack-particles.md) | Particles for whip hits and enemy attacks | ready | — | Default counts and colours | `rendering` |  |
| [58](tasks/ready/58-clod-tier-box-and-longer-hit-animation.md) | Clod tier box removed, longer hit animation | ready | — | Hit animation duration; tier label position without the box | `rendering`, `assets`? |  |
| [61](tasks/ready/61-enemy-repel-less-and-cooldown.md) | Less enemy pushback on the player, with a cooldown after a push | ready | — | New repel distances per level; cooldown length; per enemy or shared | `game`, `physics` |  |
| [62](tasks/ready/62-whip-jayson.md) | Make it possible to whip Jayson, with a new animation | ready | — | Effect of a hit (no reward assumed, as #50); hit animation look | `core` (check own ticket), `game`, `rendering`, `assets` |  |
| [63](tasks/ready/63-tv-visual-rework.md) | TV rework: colours, layout and graphics | ready | — | Office TV only or also HUD panel; colour direction; layout | `rendering`, `ui`?, `assets`? |  |
| [64](tasks/ready/64-clod-whip-hold-frame.md) | Longer hold on the Clod whip frame where it turns to the player | ready | — | Which frame; hold duration | `assets`, `rendering` |  |
| [65](tasks/ready/65-half-crit-screen-shake.md) | Critical screen shake reduced by 50% | ready | — | Confirm the impact `huge` shake is included too | `rendering` |  |
| [66](tasks/ready/66-floater-opacity-by-hit-kind.md) | Floating text: less opacity for regular hits, more for critical | ready | — | Opacity values for each kind | `rendering` |  |
| [67](tasks/ready/67-halve-crit-rates.md) | All critical chances halved | ready | — | Confirm `whipLevelMod` per-step chance stays as it is | `game` |  |

## Backlog

| ID | Ticket | Status | Depends on | Missing | Module | Owner |
|---|---|---|---|---|---|---|
| [13](tasks/backlog/13-tutorial.md) | Tutorial | backlog | — | Format: first run, contextual hints or both | `ui`, `game`? |  |
| [18](tasks/backlog/18-brainstorm-direction.md) | Brainstorm: direction | backlog | 13 | How the game plays | design |  |
| [20](tasks/backlog/20-power-ups.md) | Power-ups | backlog | 18 | Which power-ups, duration | `core`, `game`, `rendering` |  |
| [21](tasks/backlog/21-errands-git-servers-dmcas-more.md) | Errands (git servers, DMCAs, more) | backlog | 18 | Errand list and rules | design, then `core`, `game`, `rendering`, `ui` |  |
| [22](tasks/backlog/22-stars-heat.md) | Stars (heat) | backlog | 18 | Thresholds, effects, decay | `core`, `game`, `ui` |  |
| [23](tasks/backlog/23-channel-and-dmca-claims.md) | Channel and DMCA claims | backlog | 22 | Design, together with #21 | `game`, `ui` |  |
| [24](tasks/backlog/24-adaptive-drumming-audio.md) | Adaptive drumming audio | backlog | — | Layer design, beat combo | `audio` |  |
| [25](tasks/backlog/25-police-raids.md) | Police raids | backlog | — | Whole design | TBD |  |
| [26](tasks/backlog/26-takedown-notice-and-announcement-channel-remainder.md) | Takedown notice and announcement channel, remainder | backlog | 21, 23 | Scope left after #21 and #23 | TBD |  |
| [27](tasks/backlog/27-easter-eggs.md) | Easter eggs (all of `INSIDE_JOKES.md`), and `+1 FPS` pop-ups | backlog | — | Final list from the user, then beats and endings | `game`, `ui`, `rendering` |  |
| [28](tasks/backlog/28-final-art-style.md) | Final art style | in progress | — | User review of the "Vice sunset" experiment (branch `art-style-28`); artist, budget | art | Claude (art-style) |
| [59](tasks/backlog/59-troll-spawns-off-wooden-deck.md) | Troll spawn points: top corners of the wooden deck, the boat for the concrete deck | backlog | — | Spawn point on office levels 1 and 2 (upper deck still locked); whether the porch counts as wooden deck | `game` |  |
| [60](tasks/backlog/60-spawn-trolls-one-at-a-time.md) | Spawn trolls one at a time, not as a group, same rate | backlog | — | Base delay and random range per office level (playtest) | `game` |  |

## Handoff protocol

1. Take only a ticket that is `ready` and has no dependencies left.
2. Before starting, set it to `in progress` and fill in the owner.
3. Edit only the files or module listed for the ticket. Changes to shared contracts (`core`) need their own ticket.
4. Definition of done for code: type check, lint, tests and build all pass.
5. When finished, delete the ticket file and its row, remove its ID from other tickets' dependencies, and report the handoff note to the user.
6. If stuck, set `blocked`, say why in the ticket, and stop.
7. **Never install dependencies.** Only the user installs packages. Propose them under "Dependency requests" below and continue without them, or mark the ticket `blocked`.
8. Parallel agents must not edit the same file. **One coordinator updates this file and `tasks/`** (ready/backlog folders); workers report their status and handoff note to it.

## Adding a ticket

Add a row to the table and a file `tasks/ready/<ID>-<short-name>.md` (or `tasks/backlog/` if not ready). IDs are numbers: take the next one, starting from 30, and never reuse one, even after its ticket is removed. In prose, write a ticket as `#10`.

## Dependency requests

Agents propose; the user decides and installs. Format: `package@version, ticket ID, why, alternatives considered (including no package).`

_None yet._
