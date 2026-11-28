# 62: Make it possible to whip Jayson, with a new animation

Status and dependencies: [`TODO.md`](../../TODO.md).

## Ticket

- **Jayson can be whipped.** The player can hit Jayson with the whip, like other targets.
- **New animation for the hit.** Jayson gets his own hit animation (sprite frames plus an entry in the animation table), played when he is whipped.

## Current state

- Jayson is an interactable (`kind: 'jayson'` in `src/core/interactables.ts`). Today he is used for the upgrade action, not for the whip.
- His figure is drawn in `src/rendering/apartment/jayson-figure.ts`. The sprite is in `src/assets/art/jayson.ts`. Jayson has an idle animation (`jayson-idle` in `src/assets/animations.ts`) and no hit animation.
- The pupil at the drum kit (#50) is also meant to be whippable, with no reward. Keep the two consistent.

## Missing

- What a whip hit on Jayson does: no reward, a token or motivation reward, or a health bar. Working assumption: no reward, as for #50.
- Whether he is whipped in the apartment only or wherever he is drawn.
- Look of the hit animation: number of frames, fps, and whether he is pushed back or only flashes.

## Module

`core` (new whip target, a shared contract, so check it needs its own ticket first), `game` (whip hit handling), `rendering` (animation), `assets` (sprite frames and `ANIMATION_DATA` entry).

## Done when

- A whip swing that reaches Jayson registers a hit, with the agreed effect.
- Jayson plays a new hit animation when hit, then returns to idle.
- The animation is a new entry in `ANIMATION_DATA`, with its frames registered in `SPRITE_DATA`.
- Tests cover the hit on Jayson and the animation choice (idle again after the hit).
- Placeholder pixel art only, per the project rules.
