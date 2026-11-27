# 32: Model tiers: a swarm of smaller Claudes per Clod

Status and dependencies: [`TODO.md`](../TODO.md).

## Goal

Each Clod already has a tier (Free, Pro, Max, Ultra) that changes its base stats (#J4, #J5). This ticket adds a second layer: each Clod is also a crowd of smaller Claude models, and the plan decides which models and how many. The aim is visual mayhem on screen that grows with upgrades, so the game starts small and compounds.

## Experiment setup

- Build it on its own branch (for example `model-swarm`) in its own worktree under `.claude/worktrees/`, with its own build. `master` stays untouched until the values and the spawn rule are chosen.
- Tuning values live in `tuning`, not in code, so they can be changed without touching logic.

## Ticket

- **Model mix per tier (starting proposal, to tune):**

  | Tier | Models per Clod |
  |---|---|
  | Free | Haiku only (1 to 2) |
  | Pro | Sonnet, plus up to 2 Haiku |
  | Max | Opus, 2 to 3 Sonnet, about 5 Haiku |
  | Ultra | Fable, 2 Opus, 5 to 10 Sonnet, 10 to 20 Haiku |

- **The existing rules still hold.** Everything a Clod does today keeps working as is: tier base stats, motivation, whip hits, fleeing, rate limits, income. The swarm adds to a Clod; it does not replace its numbers. The values are tuned on top.
- **Yield per model size.** Each model type has its own yield rate for tokens and progress. Haiku is low, Fable is very high. Values are tuned in `tuning`, not in code.
- **Yield applies to tokens and progress.** Each working model contributes to the Clod's token income and to its progress.
- **Models outnumber desks, so they do not sit on the desk.**
  - In the working state, models hover around the desk and walk around it.
  - When scared, they run away from the desk (the flee behaviour), then return.
  - They must not stack on one spot.
- **Visual size.** Haiku is drawn visually smaller than Sonnet, Sonnet smaller than Opus, and so on up to Fable. Placeholder art and shapes only (see `ART_AUDIO.md`).
- **Spawn: two options to test.**
  - **A. Flat rate:** a Clod spawns its models at a steady rate up to its tier's cap.
  - **B. Frenzy spawn (uses frenzy, built: `GAME_DESIGN.md` section 13g):** during frenzy, a Clod spawns extra smaller models. They are timed and disappear after a set time, so the crowd grows with frenzy and fades afterwards.
- **Performance.** A hard cap on total sprites on screen, set in tuning. The headless and browser builds must both stay within it.

## Module

`core` (model types, tier mix and yield in tuning, a contract change that needs its own step), `game` (spawning, yield, the timed frenzy spawns), `physics` (walk-around and flee steering), `rendering` (per-model size and placement), `ui` (only if the tooltip shows the model mix).

## Open

1. Values: the number of each model per tier (the table above is a starting proposal); the yield per model; the spawn rate or frenzy spawn count; the sprite cap.
2. Spawn rule: A (flat rate) or B (frenzy-timed), or both as a comparison in the experiment branch?
3. Timing for option B: how long spawned models last, and do they respawn while frenzy continues?
4. Walk-around: radius and speed around the desk; how fast a scared model runs away and returns.
5. Does the tooltip or HUD show the model mix per Clod?
6. Do the model counts scale with the tier's base stats, or are they fixed per tier?
