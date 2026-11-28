# 55: Remove ceiling fan, rotate bed

Status and dependencies: [`TODO.md`](../../TODO.md).

## Ticket

- **Remove the ceiling fan.** It is no longer drawn in the apartment.
- **Rotate the bed 180 degrees.** The bed sprite is drawn turned round, so its head and foot swap.

## Current state

- The ceiling fan is in `src/assets/animations.ts` (`ceiling-fan`) and `src/assets/sprite-data.ts` (`ceiling-fan-0` to `ceiling-fan-3`, from `CEILING_FAN` in `art/furniture-living.ts`). Keep the sprite file if the standing fan (`fan-standing`) still uses it; only remove what the ceiling fan no longer needs.
- The bed is `bed` in `src/assets/sprite-data.ts` (from `art/furniture-outdoor-bedroom.ts`).

## Module

`rendering` (apartment furniture) and `assets` (sprite entries). No gameplay or `core` change.

## Done when

- No ceiling fan appears in any room, and its animation entry is gone.
- The bed is drawn rotated 180 degrees, in the same place.
- The standing fan still draws.
- The type check and build pass; no unused sprite or animation entries remain.
