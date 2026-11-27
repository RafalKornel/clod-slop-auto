# 42: DMCA agent steals TV progress

Status and dependencies: [`TODO.md`](../TODO.md).

## Ticket

- **New enemy kind: DMCA agent** (working name; "rockstar agent" is the alternative). It is not a troll: its own model, its own placeholder sprite that is clearly different from the troll (shape and colour), its own name, tooltip, hit box and sounds.
- **It goes to the TV, not to a Clod.** It walks to the progress TV (`GAME_DESIGN.md`, "Progress is on a TV in the office") and stands beside it. It does not follow or spam Clods.
- **While an agent is near the TV, progress cannot go up.** Clod progress ticks add nothing to the stage while at least one agent is near. Tokens and motivation are unaffected.
- **It steals progress at a rate tied to the current flow.** While near, progress drops by `stealShare × flow`, where `flow` is the progress per second the working Clods would add at that moment (each Clod's tick scaled by its tier, as in `game/progress.ts`). Fleeing, walking-back and idle Clods add nothing to the flow. With the starting value, the steal is about half of what the Clods would have made, so it is the same order of magnitude. `stealShare` is one variable in tuning, default `0.5`.
- **Whip removes it.** It has health like a troll and leaves when defeated. Its health, hit box and speed are tuning values.

## Defaults I chose (change in tuning, not in code)

- Progress never drops below the start of the current stage. A steal cannot undo a completed stage.
- Spawn from office level 2 and only while at least one Clod is working. At most one agent on screen at a time at first.
- Spawn timing is a separate `tuning.dmca` block, like `tuning.troll`.
- "Near the TV" uses one radius in tuning, default the same range the player uses to open the TV detail view.
- A whipped agent pays no tokens, like a troll that leaves without being defeated. Simpler to change later.
- If no agent is near, nothing changes from today.
- Stealing shows a `-N%` pop-up at the TV every 0.5 s while it is stealing, in the same style as the progress share pop-ups (`GAME_DESIGN.md` section 9), in the colour of this kind.

## Architecture notes

- `ARCHITECTURE.md` says anything that targets and follows Clods is an enemy. This agent targets the TV instead. Reuse `Enemy` for health, whip hits and transitions, and override the target, or add a sibling base if the target model does not fit. Decide when building; the compiler lists each place that needs an entry.
- Adding the kind to `EnemyKind` is a change to `core`. It is part of the enemy recipe in `ARCHITECTURE.md`, so it stays in this ticket.
- The progress gate and the steal are rules, so they go in `game` and take their values as inputs. They must have tests: progress blocked while near, steal equal to `stealShare × flow`, no steal below the stage start, no steal with no working Clods.

## Module

`core` (new `EnemyKind` and subclass, with `rebuild`), `game` (TV gate, steal rule, spawn rule, tuning), `rendering` (figure, name, tooltip, hit box, steal pop-up), `audio` (sounds in `ENEMY_SOUNDS`).

## Open (none block the start)

1. Final name: DMCA agent or rockstar agent.
2. Final `stealShare`, after playtesting. Start at `0.5`.
