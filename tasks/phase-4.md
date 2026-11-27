# Phase 4: chaos, enemies and movement

Starts with a brainstorm (F1). K1 only needs design. Ticket details only. Status, owner and dependencies are in [`TODO.md`](../TODO.md).

### F1: Brainstorm the direction
- The direction is Vampire Survivors chaos (many moving elements, many interactions) plus Overcooked-style errands (K2).
- Work out how it plays, and what replaces the escape at zero motivation.
- Its results unblock F3, F4, F5 and phase 5.

### K1: Troll levels
- The higher the game level, the more enemies spawn, and the stronger they are.
- For now they are all trolls, with different levels. Levels differ by stats, and visually by size.
- A bigger troll needs a matching body radius and hit box, not only a bigger sprite. These and the spawn limits are in `game/tuning.ts`.
- Open: the number of levels; stats and size per level; spawn count and rate per game level; whether levels mix in one stage; what counts as the game level (stage, office level or heat, F7).
- Later, not in this task: new enemies, with new mechanics they interact with (phase 5). Heat (F7) basically indicates the game level.

### F3: Stop the escape cascade
- Today a troll's hits drain a Clod until it flees, and the troll moves on to the next one. One troll can leave all Clods running around.
- Troll hits should no longer pull Clods away.
- Open: the replacement for the escape at zero motivation (F1).

### F4: Movement speed
- The player feels slow.
- Open: a plain speed increase, progression, an upgrade or power-ups. Choose one.

### F5: Power-ups
- A fully fed Clod (motivation at maximum) drops a power-up, or a killed enemy drops one.
- Open: which power-ups exist and how long they last.
