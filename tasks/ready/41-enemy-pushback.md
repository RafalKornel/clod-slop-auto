# 41: Enemy pushback on hit

Status and dependencies: [`TODO.md`](../../TODO.md).

## Ticket

- **Hitting an enemy pushes it back**, away from the whip hit, so the hit reads as a whip strike and creates space.
- The push applies to each enemy hit, so it works on enemies that are hit by the sweep (section 3 of `GAME_DESIGN.md`).

## Module

`game` (hit reaction rules), `physics` (push movement), `rendering` (only if the push needs a visual cue).

## Open

1. Push distance and duration, and whether it eases out.
2. Does pushback scale with whip level or charge, or stay flat?
3. Do bosses or heavy enemies resist the push, or move less?
4. Can a push move an enemy into a wall or another enemy, and what happens then?
5. Does the push cancel an enemy's current movement, or add to it?
