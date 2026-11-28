# 59: Troll spawn points on the decks

Status and dependencies: [`TODO.md`](../../TODO.md).

## Ticket

- **Wooden deck (upper deck, office level 3 and up): spawn at its top corners.** Trolls appear at the top-left and top-right corners of the wooden deck, far from the player's usual view. They do not appear in the middle of the deck.
- **Concrete deck (office level 5 and up): spawn at the boat.** Trolls appear at the moored boat beside the concrete deck (`FLOOR_WATER`), not on the concrete floor.
- Works together with #60: each troll of a group, and each troll of a swarm, spawns on its own at one of these points.

## Current state

- Spawn rules are in `GAME_DESIGN.md` (section on trolls, around line 161): trolls of one group arrive side by side at one entrance, the porch below the main room, or, from office level 3, the porch or the upper deck at random.
- The upper deck is wooden (`FLOOR_DECK`) at 0, 112, 600 x 112 in `docs/art/APARTMENT_PLAN.md`. The porch is also `FLOOR_DECK` but is not the deck named in this ticket.
- The concrete deck is `FLOOR_CONCRETE` at 0, 0, 600 x 112, unlocked at office level 5.
- The boat is the `boat` sprite at x 300, y -52 (96 x 40) in `src/rendering/apartment/furniture.ts`, line 84.

## Missing

- Spawn point for office levels 1 and 2, when the upper deck is still locked. Options: porch only, or the main room porch below.
- Whether the porch also counts as "wooden deck" and gets the top-corner rule.

## Module

`game` (spawn entrance choice), with the points taken from the apartment layout. Tests for the spawn point per office level.

## Done when

- From office level 3 to 4, trolls spawn only at the top-left or top-right corner of the upper deck.
- From office level 5 up, trolls spawn only at the boat.
- Below level 3, trolls spawn at the agreed fallback point only.
- Tests in `game` cover the spawn point for each office level.
