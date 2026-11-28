# 49: Remove the Maestro desk, office upgrades through Jayson

Status and dependencies: [`TODO.md`](../../TODO.md).

## Ticket

- **Remove the Maestro desk.** The desk the player (the Maestro) used to update the office is removed from the room, from the interactables list and from the prompts. The Maestro sprite and the player's movement stay.
- **Jayson is the interaction.** Updating the office or the building happens by talking to Jayson, the tenant beside the sofa. Walking up to Jayson shows the same prompt the desk showed, and the same upgrade options open.
- **Same upgrade rules.** Costs, levels and what each level adds do not change. Only where the player interacts changes.

## Current state

- `src/rendering/maestro-desk.ts` draws the Maestro desk. `src/rendering/draw-list.ts` sorts it with the other figures.
- `src/core/interactables.ts` has a `maestro-desk` interactable, and `src/ui/prompt-model.ts` builds its prompt.
- `src/game/office-levels.ts` says the Maestro's desk never moves. That comment changes with the removal.
- `src/rendering/apartment/jayson-figure.ts` draws Jayson with "no collision, no tooltip". He is not interactable today.
- `src/headless/control/` and `src/headless/mcp/tools.ts` refer to the Maestro desk as a target.

## Assumptions

- Jayson's spot becomes the interaction point. Jayson keeps his idle animation.
- The space the Maestro desk leaves stays empty. Nothing new is placed there in this ticket.

## Module

`game` (`office-levels.ts`, the interaction that opens upgrades), `rendering` (remove `maestro-desk.ts` and its draw-list entry, give Jayson a tooltip), `ui` (`prompt-model.ts`), `headless` (targets and tools). **Core rule:** the `maestro-desk` interactable lives in `core/interactables.ts`. Removing it is a `core` contract change, which per `TODO.md` rule 3 needs its own ticket. The coordinator splits that step out before a worker starts it.

## Done when

- The Maestro desk is no longer drawn, listed as an interactable, or shown in a prompt.
- Standing next to Jayson shows the office-upgrade prompt, and the upgrade flow works as the desk's did.
- Jayson's tooltip and prompt show in the same style as the other interactables.
- Tests in `core`, `game` and `ui` cover the new interaction and the removed desk, and the headless targets list Jayson instead of the desk.

## Decisions (2026-11-28, coordinator)

- The core split (rule 3) is handled by the coordinator as a separate first step of this work.
