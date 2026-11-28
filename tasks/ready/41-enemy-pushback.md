# 41: Enemy pushback on hit

Status and dependencies: [`TODO.md`](../../TODO.md).

## Ticket

- **Hitting an enemy pushes it back**, away from the whip hit, so the hit reads as a whip strike and creates space.
- The push applies to each enemy hit, so it works on enemies that are hit by the sweep (section 3 of `GAME_DESIGN.md`).

## Module

`game` (hit reaction rules), `physics` (push movement), `rendering` (only if the push needs a visual cue).

## Decisions (defaults, to tune by playtest)

1. **Distance and duration:** trolls 14, 12, 10 and 6 units by level, DMCA agents 8, 7, 6 and 5 (`pushDistance`), 0.25 s (`pushSeconds`). It eases out (quadratic, fast start, slow end).
2. **Scaling:** the distance rises 20% per whip level (`whip.upgrade.pushStep`, applied as `pushScale` in `whipStats`). Not tied to charge.
3. **Heavy enemies:** bigger enemies get less push. The DMCA agent is pushed off its TV spot and walks back after the push. No bosses exist yet.
4. **Walls:** a push stops at a wall and ends there. Enemies do not block each other; they can overlap, as they already can.
5. **Movement:** a push takes over the enemy's position until it ends. A spamming enemy stops spamming and walks back to its Clod afterwards. A walking enemy resumes its walk after the push.

Core change: `Enemy` gains a `push` field (`EnemyPush`), which the shared `core` rules require a ticket for. Flagged for review.

## Status

Implemented in `game/enemy-push.ts`, `physics/enemy-push.ts`, `game/whip-hits.ts`, `game/enemies.ts`, `physics/physics-system.ts`, and `game/tuning.ts`. Tests added. Typecheck and lint pass.

Open: `scenes/office-walls.test.ts` (seeded long run, level 4) fails. The player ends up 0.5 units inside the drum kit's corner, next to the top wall. This comes from `core/math/circle-push.ts` (`pushCircleOut`) resolving a convex corner. A third pass does not fix it. The change alters the seeded run, which exposes the corner. Not fixed here because it is a `core` change.
