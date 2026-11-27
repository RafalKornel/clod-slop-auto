# 39: Progress driven by token count

Status and dependencies: [`TODO.md`](../TODO.md).

## Ticket

- **Progress speed follows tokens, not a flat rate.** Replace the flat progress rate, which comes from the number of Claudes and their subscriptions, with a progress tick per second derived from the player's token count.
- **Intended loop:** first the player raises the efficiency of the Claudes they have and spams them to build tokens; then progress speeds up as tokens grow.
- **Keep a small base rate.** Progress still moves with no tokens, but the base is smaller than it is now.
- **Tokens contribute more than the base.** Above the base, the token term is the larger part of the progress rate.

## Module

`core` (progress tuning and the per-second rate, a contract change that needs its own step), `game` (rate calculation, replacing the flat rate), `ui` (only if the rate is shown). `GAME_DESIGN.md` also needs an update: the progress tick is currently rolled once per Clod per 0.5 s.

## Open

1. Formula: how tokens map to the progress rate (linear, logarithmic or capped), the base rate, and the token share of the total.
2. Do Claude count and subscriptions still affect progress, or does only the token count drive it?
3. Does the progress critical (5%, ×3, per `GAME_DESIGN.md`) stay, and does it still roll per Clod per 0.5 s?
4. Is the progress rate shown in the HUD, beside the `+N/s` income?
