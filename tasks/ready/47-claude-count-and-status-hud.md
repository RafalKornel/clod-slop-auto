# 47: Claude count and status in the top-right HUD

Status and dependencies: [`TODO.md`](../../TODO.md).

## Ticket

- **Count.** A panel in the top-right corner shows how many Claudes the player has: "1 Claude" at the start, rising to "6 Claudes" in the example the user gave. It updates as Clods are bought.
- **Status per Claude.** Under the count, each Claude shows its current state, such as working, fleeing, being attacked and so on. Use the states the Clod already has in code. The list is written into this ticket when the work starts.
- **Level per Claude.** Each row also shows the Claude's level. We assume this is its subscription tier (Free, Pro, Max, Ultra, Mythical, AGI), since that is what a Clod already carries. Shown as the tier name.
- **Read only.** The panel only displays state. It does not change the simulation or add input.

## Current state

`src/ui/` already has `StatusHud.tsx`, `status-model.ts`, `subagent-count-model.ts` and `Hud.tsx`. The top-right corner is not used by a Claude panel yet. Clods live in `src/core/state/clod.ts`, with `tier` and a state.

## Assumptions

- "Level" means the subscription tier. If the user means the whip level or another number, change this ticket before starting.
- Only Clods are counted, not subagents.

## Module

`ui` (a new panel component and a model file that builds the rows from the game state, with its own tests in the same style as `status-model.ts`). Read-only use of `core` state. No `core` contract change.

## Done when

- The panel is in the top-right corner, styled like the other HUD panels.
- It shows the correct count at 1 and at 6 Claudes, and updates when a Clod is added.
- Every row shows the Claude's state and tier.
- Model tests cover each state and each tier name.

## Decisions (2026-11-28, user)

- "Level" is the subscription tier name.
- Statuses: Working, Being attacked (derived: an enemy is spamming that Clod), Fleeing, Returning. Frenzy is an extra marker.
- Placement (coordinator default): top-right stack, below the token box and the interaction panel, so prompts do not move.
