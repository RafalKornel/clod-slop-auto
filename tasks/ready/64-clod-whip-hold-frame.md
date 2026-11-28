# 64: Longer hold on the Clod whip frame where it turns from keyboard to player

Status and dependencies: [`TODO.md`](../../TODO.md).

## Ticket

- **Longer frame.** In the whipped animation of a Clod, the frame where the Clod is turned from the keyboard towards the player stays on screen longer than the others.

## Current state

- The whipped animation is `clod-whipped` in `src/assets/animations.ts`: 4 frames at 8 fps (`clod-whipped-0` to `-3`), so every frame lasts the same 0.125 s.
- `SpriteAnimation` has only one `fps` value, so a single frame cannot be held longer. Per-frame timing needs a change to the animation type.
- The whipped state is chosen in `clodAnimation` (`src/rendering/character-animations.ts`).
- Not the same as #58, which changes the hit reaction (sprite shake and red flash) in `draw-list.ts`.

## Missing

- Which frame is the turn (index 0 to 3, or the frame where the Clod faces the player).
- How long that frame holds (start around 0.3 s, playtest).
- Whether the other frames keep 8 fps.

## Module

`assets` (animation type gets per-frame durations, or a hold on one frame), `rendering` (`animationFrame` uses it).

## Done when

- The turn frame of `clod-whipped` shows for the agreed duration; the other frames keep their timing.
- The per-frame timing is in `ANIMATION_DATA`, not hard-coded in the renderer.
- Tests in `rendering` cover the frame chosen at a given time (including the held frame).
