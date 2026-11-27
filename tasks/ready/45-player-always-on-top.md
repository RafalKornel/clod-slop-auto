# 45: Player and whip always drawn on top

Status and dependencies: [`TODO.md`](../../TODO.md).

## Ticket

- **The player is always on top.** Every other drawn entity (Clods, enemies, DMCA agents, desks, the drum kit, the TV and so on) renders below the player.
- **The whip is always visible.** The whip, including its rope, tip trail and crack spark, renders above every other entity, so it is never hidden behind a Clod or a desk.
- **Floaters and HUD are not changed.** Number pop-ups and the HUD keep their current layers unless a later ticket says otherwise.

## Current state

`src/rendering/draw-list.ts` sorts all figures by `sortY` (their y position), and the player is one of them. A Clod or desk further down the screen can therefore draw over the player, and the whip is an overlay of the player's figure, so it follows the same order.

## Module

`rendering` (`draw-list.ts`: draw order for the player and whip figures, and a separate layer after the sorted figures). No `core` contract change is needed.

## Done when

- A Clod, enemy or desk that overlaps the player is drawn under the player.
- The whip stays visible over every entity while it swings.
- Unit tests in `rendering` cover the draw order.
