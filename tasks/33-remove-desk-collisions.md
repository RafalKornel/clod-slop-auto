# 33: Remove collisions with desks

Status and dependencies: [`TODO.md`](../TODO.md).

## Ticket

- **Desks stop blocking movement.** Clods, models (#32) and any other moving entity pass through desks instead of being pushed out by them.
- **Default assumption:** every moving entity ignores desk collision. The desk stays drawn and stays interactable (the whip can still target it), only its physical blocking goes.
- The change is limited to the desk's physics body. Hitboxes for whip hits, desk states and tokens are not affected.
- Existing tests that assert desk blocking are updated to assert pass-through.

## Module

`physics` (collision and movement, `collision.ts`, `clod-movement.ts`, `repel.ts`, `roam.ts`). `core` only if desk collision data in `interactables` must change; that would need its own step.

## Open

1. Confirm the default: does every moving entity pass through desks, or only Clods?
2. Should desks keep any collision with the player, or with the whip?

## Answers (2026-11-27)

Every mover, including the player and pushes, passes through Clod desks. The Maestro's desk and the drum kit stay solid. Whip behaviour is unchanged.
