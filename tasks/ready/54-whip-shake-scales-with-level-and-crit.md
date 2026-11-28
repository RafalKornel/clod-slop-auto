# 54: Whip shake scales with level and crit

Status and dependencies: [`TODO.md`](../../TODO.md).

## Ticket

- **Every whip swing shakes.** Each whip swing (not only hits) gives a shake, like the shake a hit on an enemy already gives.
- **Strength scales with whip level and crit.** A higher whip level shakes more; a critical hit shakes more than a normal one. Both steps are configurable values.
- **Values are configurable.** Shake strength per whip level, the crit multiplier, and the duration are each one value in one config place.

## Current state

A hit on an enemy shakes today (`GAME_DESIGN.md` section 13b). The whip swing itself does not.

## Missing

- Base strength, duration, and the per-level and crit values (playtest; start with small numbers).
- Shake target: the screen or the whip only. Assume the whip and its hand, unless the user asks for the whole screen.

## Module

`rendering` (shake and config). `game` provides the whip level and crit flag already; read them, do not change them.

## Done when

- Every whip swing shakes, and a crit or higher whip level shakes more than a basic swing.
- Changing one config value changes the shake, with no other edit.
- Tests in `rendering` cover the shake strength for level and crit (pure function of level, crit and time); the feel is checked by hand.
