# 60: Spawn trolls one at a time, not as a group

Status and dependencies: [`TODO.md`](../../TODO.md).

## Ticket

- **Spawn individually.** Instead of a whole group appearing at once, each troll spawns on its own, one after another.
- **Swarms too.** Office levels 5 and 6 also spawn their swarm one troll at a time.
- **Delay between trolls.** Each troll after the first waits a configured base delay plus a random extra delay. Both values are config values in `tuning.troll`.
- **Same effect.** The trolls per second stay about the same as in the group table (`GAME_DESIGN.md`, troll table). The base delay and random spread are set so the average rate matches.
- Works together with #59: each individual troll uses the spawn point rule from #59.

## Current state

- Trolls come in groups every "seconds between spawns" (troll table in `GAME_DESIGN.md`). A group of 1 to 3 (levels 1 to 4) or a swarm of 8 (levels 5 and 6) arrives side by side at one entrance.
- The values live in `tuning.troll`.

## Missing

- Base delay and random range between trolls, per office level (playtest; start from the group gap divided by the group size).
- Whether each troll picks its entrance on its own (today the whole group shares one entrance). With #59 the spawn point is fixed per office level, so this may not matter.

## Module

`game` (spawn timing in tuning and the spawn logic). Tests cover the spawn timing and the per-second rate.

## Done when

- Trolls of one group or swarm spawn one at a time, each after the base delay plus a random extra delay.
- Over a long run, trolls per second match the group table for each office level.
- No two trolls spawn on the same frame.
- Values are in `tuning.troll`.
- Tests in `game` cover the spawn timing and the rate.
