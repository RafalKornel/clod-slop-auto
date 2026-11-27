# 39: Progress driven by token count

Status and dependencies: [`TODO.md`](../../TODO.md).

## Ticket

- **Progress speed follows tokens, not a flat rate.** Replace the flat progress rate, which comes from the number of Claudes and their subscriptions, with a progress tick per second derived from the player's token count.
- **Intended loop:** first the player raises the efficiency of the Claudes they have and spams them to build tokens; then progress speeds up as tokens grow.
- **Keep a small base rate.** Progress still moves with no tokens, but the base is smaller than it is now.
- **Tokens contribute more than the base.** Above the base, the token term is the larger part of the progress rate.

## Module

`core` (progress tuning and the per-second rate, a contract change that needs its own step), `game` (rate calculation, replacing the flat rate), `ui` (only if the rate is shown). `GAME_DESIGN.md` also needs an update: the progress tick is currently rolled once per Clod per 0.5 s.

## Decided (2026-11-27)

Both modes are built side by side, switched in the debug menu (O). The Clods mode stays the default. The token mode is described in `GAME_DESIGN.md`, section 13i: tokens held in the wallet, square root curve, at least one working Clod, one office tick with criticals, rate shown in the HUD.

## Open

1. Playtest both modes, then choose one (and remove the other) or keep the switch.
2. Token mode numbers (`tuning.progress.tokenMode`).
