# 53: Particles for whipping and attacks

Status and dependencies: [`TODO.md`](../../TODO.md).

## Ticket

- **Whip hits spawn particles.** Each whip hit on a character (Clod, enemy, subagent) emits a small burst of particles at the hit point.
- **Attacks spawn particles.** An enemy attack on a Clod (a troll hit, spam hit) emits a small burst at the Clod.
- **Small and configurable.** The number of particles is a config value per effect (whip hit, enemy attack), default a few per hit. It is one number to change, not a UI setting.
- Particles are short-lived and do not block input or affect gameplay. They are visuals only.

## Current state

The whip hit already shows a white burst and the enemy attack shows a lunge and a flash (`GAME_DESIGN.md` sections 13a and 13b). Particles are new.

## Missing

- Default particle counts for each effect, and their colour (white for whip, kind colour for attacks, to be playtested).
- Whether a crit gets more particles (the shake ticket, #54, scales with crit; particles do not have to).

## Module

`rendering` (particle system and draw), with its config in the render config. No `core` change: effects are read from the events the game already sends.

## Done when

- A whip hit and an enemy attack each emit a burst of particles, with counts from the config.
- Changing one config number changes the count, with no other edit.
- Tests in `rendering` cover the particle count and lifetime (deterministic, with the time passed in); the look is checked by hand.
