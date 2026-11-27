# 37: Core: desks not solid, locked desk spots

Status and dependencies: [`TODO.md`](../TODO.md).

## Ticket

Shared contract changes for #33 and #36.

- `Office.solidRects()` returns only the Maestro's desk and the drum kit. Clod desks no longer block (#33).
- A desk spot is either not gated or gated by a milestone number (1 to 20). A gated spot is locked until that many milestones are reached. The locked state is derived from `PortProgress`, not stored twice.
- A locked spot is not an interactable.
- `buy-desk` can reject a locked spot with its own reason.

## Module

`core`.
