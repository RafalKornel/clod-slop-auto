# 61: Less enemy pushback on the player, with a cooldown after a push

Status and dependencies: [`TODO.md`](../../TODO.md).

## Ticket

- **Smaller pushback.** When an enemy repels the player, the player is pushed back less than now.
- **Cooldown after a push.** Once the player has been pushed back, the same enemy cannot push them again for a set time, even if the player is still in its reach. Within that time the enemy does its other activity as before.

## Current state

- Enemies repel the player when the player is within `attackReach`. The push goes to `repelDistance` (centre-to-centre), and a repel is due at once when the player is in reach, then every `attackIntervalSeconds`.
- The values per office level live in `tuning.troll` (`src/game/tuning.ts`, around line 65 and the per-level blocks from about line 530). Each enemy type has its own `repelDistance`.
- The repel movement is in `src/physics/repel.ts`.

## Missing

- New `repelDistance` per enemy type and office level (playtest; the current values are 64 to 80).
- Cooldown length in seconds (playtest).
- Whether the cooldown is per enemy or shared by all enemies. Working assumption: per enemy.

## Module

`game` (tuning and repel timing), `physics` (repel step) if the cooldown is checked there.

## Done when

- A repel moves the player less than before, by the new `repelDistance` values in `tuning.troll`.
- After one repel by an enemy, that enemy cannot repel again until the cooldown has passed, and the cooldown is a config value.
- Tests in `game` or `physics` cover the cooldown (a second repel inside the window does nothing, one after it lands) and the new distance.
