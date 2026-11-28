# 56: Dim non-interactable environment

Status and dependencies: [`TODO.md`](../../TODO.md).

## Ticket

- **Dim the environment that is not interactable.** Walls, furniture, decor and other scenery that the player cannot use get a small dimming, the same way the floor is dimmed now (commit `5158277`, "Darken the floor in every room").
- **Interactable things are not dimmed.** Desks, Clods, the drum kit, Jayson, the TV and the shop items stay at full brightness, so they stand out.
- The dim is one value in the render config, so it can be tuned in one place.

## Current state

The floor is darkened in every room (`rendering/apartment`). The same dim is applied to scenery here.

## Missing

- The dim strength (a small value, to be checked by eye).
- The exact list of interactable kinds; ask the user if one is unclear.

## Module

`rendering` only. The interactable kinds are read from the existing game state; no `core` change.

## Done when

- Non-interactable scenery draws with the dim, and interactable things draw at full brightness.
- Changing one config value changes the dim strength.
- Tests in `rendering` cover which kinds are dimmed; the look is checked by hand.
