# 32: Model tiers: a swarm of smaller Claudes per Clod

Status and dependencies: [`TODO.md`](../TODO.md).

## Goal

Each Clod already has a tier (Free, Pro, Max, Ultra) that changes its base stats (#J4, #J5). This ticket adds a second layer: each Clod is also a crowd of smaller Claude models, and the plan decides which models and how many. The aim is visual mayhem on screen that grows with upgrades, so the game starts small and compounds.

## Experiment setup

- Build it on its own branch (for example `model-swarm`) in its own worktree under `.claude/worktrees/`, with its own build. `master` stays untouched until the values and the spawn rule are chosen.
- Tuning values live in `tuning`, not in code, so they can be changed without touching logic.

## Decisions (2026-11-27)

These replace the earlier proposal, including the sprite cap and the choice of spawn rule.

- **The Clod** stays seated at its desk as today. Its crew is extra, smaller figures.
- **Crew only in frenzy.** No models are around until the Clod's bar is filled and frenzy starts. The whole crew then appears, and fades about 2 s after the 6 s frenzy ends.
- **Crew per Clod (fixed):**

  | Tier | Fable | Opus | Sonnet | Haiku | Total |
  |---|---|---|---|---|---|
  | Free | 0 | 0 | 0 | 1 | 1 |
  | Pro | 0 | 0 | 1 | 3 | 4 |
  | Max | 0 | 1 | 3 | 6 | 10 |
  | Ultra | 1 | 2 | 6 | 12 | 21 |

- **Visual size:** Haiku < Sonnet < Opus < Fable. Placeholder art and shapes only.
- **Yield per model (tuning):** Haiku 0.25, Sonnet 1, Opus 3, Fable 10. No tier multiplier.
  - Tokens per second, added to the Clod's own income and tripled by frenzy.
  - The same number is paid when the whip hits that model.
  - Progress rises in the same proportion as the steady tokens.
- **Whip and trolls:** the whip hits models for tokens. Models have no motivation or health. Trolls ignore them.
- **Fleeing:** models react only to their own Clod, not to the player or trolls passing by.
- **Movement:** each model wanders 1 to 3 desks from its own desk, over desks, without stacking.
- **No sprite cap** in this experiment: every model is drawn.
- **Information:** the Clod tooltip lists the crew. One combined income pop-up per Clod.

## Experiment values to confirm

- Max crew split (1 Opus, 3 Sonnet, 6 Haiku): only the total of 10 was given.
- A model hit pays once per swing, ignores whip level and tier, is tripled in frenzy, and keeps fractions until they add up to a whole token.
- Models earn during the 6 s frenzy only. They can still be hit while fading, at the untripled rate.
- An enemy hit that cancels the frenzy makes the crew scatter and fade.
- Frenzy does not triple progress (the Clod's progress is not tripled today).

## Module

`core` (model types, crew and yield in tuning, a contract change that needs its own step), `game` (crew spawning, yield, model hits), `physics` (wandering), `rendering` (model size, placement, tooltip).
