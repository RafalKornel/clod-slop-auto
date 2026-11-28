# 58: Clod tier box removed, longer hit animation

Status and dependencies: [`TODO.md`](../../TODO.md).

## Ticket

- **No box under the tier.** The rectangle drawn below Clods, behind the tier label, is removed.
- **Hit animation lasts longer.** The hit animation on a Clod currently shows for about one frame, which reads as no animation at all. It should play long enough to read clearly as a reaction.

## Current state

- The hit reaction of a Clod is computed in `src/rendering/draw-list.ts` (sprite shake, red flash opacity, recent-hit flag).
- The impact sprite is in `src/assets/art/clod.ts` (about line 764): 4 frames at 8 fps, so the whole sprite animation is about 0.5 s, but the hit reaction seen on screen is much shorter.

## Missing

- Exact duration of the hit animation (playtest; start around 0.4 to 0.6 s).
- Whether the tier label stays where it is without the box, or moves.

## Module

`rendering` (draw-list and Clod drawing). `assets` only if the sprite frame timing has to change.

## Done when

- No rectangle is drawn under the Clod tier; the label still reads clearly.
- A hit on a Clod shows its reaction for the agreed duration, held over several frames, and then settles.
- The duration is one config value.
- Tests in `rendering` cover the hit-reaction timing (pure function of time since the hit); the feel is checked by hand.
