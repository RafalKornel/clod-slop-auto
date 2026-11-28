# 57: Animated water and boat bob

Status and dependencies: [`TODO.md`](../../TODO.md).

## Ticket

- **Animated water.** The water (`FLOOR_WATER`) moves: a looping animation of a few frames, or a moving wave pattern, so the water reads as water.
- **The boat moves with the waves.** The boat (`BOAT`) rises and falls slightly, and tilts a little, in step with the water. The movement is small.

## Current state

- `src/assets/art/waterfront.ts` holds `FLOOR_WATER` and `BOAT`, used in `src/assets/sprite-data.ts`. Both are static today.
- Animations are defined in `src/assets/animations.ts` (the same way as the ceiling fan), so the water and boat can use the same mechanism.

## Missing

- Frame count and speed for the water, and the boat bob amount and period (playtest; start small).
- Whether the boat tilt is a separate frame set or a drawn offset. Default: a drawn offset, no new art.

## Module

`rendering` (animation and draw), `assets` (the water frames if the water needs them, drawn as placeholder pixel art per `CLAUDE.md`).

## Done when

- The water animates in a loop.
- The boat moves up and down slightly in time with the water, and the motion is smooth.
- Changing one config value changes the bob amount and speed.
- Tests in `rendering` cover the boat offset as a pure function of time; the look is checked by hand.
