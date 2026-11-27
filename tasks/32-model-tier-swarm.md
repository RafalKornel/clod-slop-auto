# 32: Model tiers: a swarm of smaller Claudes per Clod

Status and dependencies: [`TODO.md`](../TODO.md).

## Goal

Each Clod already has a tier (Free, Pro, Max, Ultra) that changes its base stats (#J4, #J5). This ticket adds a second layer: each Clod is also a crowd of smaller Claude models, and the plan decides which models and how many. The aim is visual mayhem on screen that grows with upgrades, so the game starts small and compounds.

## Experiment setup

- Build it on its own branch (for example `model-swarm`) in its own worktree under `.claude/worktrees/`, with its own build. `master` stays untouched until the values and the spawn rule are chosen.
- Tuning values live in `tuning`, not in code, so they can be changed without touching logic.

## Decisions (2026-11-27, revised)

Built on branch `model-swarm`, awaiting playtest. These replace all earlier proposals, including the crew that appeared with frenzy, the sprite cap and the spawn rules A and B.

- **Spawn:** each whip hit on a Clod already in frenzy spawns, on average, 0.375 / 0.5 / 0.75 / 1 / 1.25 subagents at whip levels 0 to 4, times 1 / 1.25 / 1.5 / 2 on Free / Pro / Max / Ultra, with no maximum. Independent of criticals. The hit that starts the frenzy spawns none.
- **No maximum alive** (`tuning.subagents.limitAlive` is off). With it on, these are the maximums; with it off, they set which models a tier spawns and how often:

  | Tier | Fable | Opus | Sonnet | Haiku | Total |
  |---|---|---|---|---|---|
  | Free | 0 | 0 | 0 | 1 | 1 |
  | Pro | 0 | 0 | 1 | 3 | 4 |
  | Max | 0 | 1 | 3 | 6 | 10 |
  | Ultra | 1 | 2 | 6 | 12 | 21 |

- **Which model:** random, weighted by the numbers in the table, so Haiku is the most likely.
- **Lifetime:** Haiku 3 s, Sonnet 5 s, Opus 8 s, Fable 12 s. A subagent stays after the frenzy ends or is cancelled, until its time runs out.
- **Yield per model:** Haiku 1, Sonnet 1, Opus 3, Fable 10. No tier multiplier.
  - Tokens per second while the Clod works, added to its income, tripled while it is in frenzy.
  - The same number per whip hit, once per swing, tripled in frenzy, doubled or more on a critical, rounded to a whole number (at least 1).
  - Progress rises in proportion to the added tokens per second, without the frenzy tripling.
- **Recursion (switch, on by default):** each hit on a subagent, while its Clod is in frenzy, has a 20% chance to spawn another one for that Clod. Switched in `tuning.subagents.recursiveByDefault` or in the debug menu (O).
- **Trolls** ignore subagents. They have no motivation or health.
- **Movement:** wander 40 to 120 units (about half a desk to one and a half) from the Clod's desk without stacking; hurry while the Clod is not working.
- **No sprite cap** in this experiment.
- **Information:** the Clod tooltip, shown only while the mouse is over the Clod, lists alive subagents per model (against the maximum when there is one); the debug menu shows live counts.

## Module

`core` (model types, crew and yield in tuning, a contract change that needs its own step), `game` (crew spawning, yield, model hits), `physics` (wandering), `rendering` (model size, placement, tooltip).
