# 15: Troll levels

Status and dependencies: [`TODO.md`](../TODO.md).

## Ticket

- The higher the game level, the more enemies spawn, and the stronger they are.
- For now they are all trolls, with different levels. Levels differ by stats, and visually by size.
- A bigger troll needs a matching body radius and hit box, not only a bigger sprite. These and the spawn limits are in `game/tuning.ts`.
- Open: the number of levels; stats and size per level; spawn count and rate per game level; whether levels mix in one stage; what counts as the game level (stage, office level or heat, #22).
- Later, not in this task: new enemies, with new mechanics they interact with (#21, #22, #23). Heat (#22) basically indicates the game level.
