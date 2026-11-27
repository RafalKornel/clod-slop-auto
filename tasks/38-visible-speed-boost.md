# 38: Stronger, visible speed boost with wind lines

Status and dependencies: [`TODO.md`](../TODO.md).

## Ticket

- The walking speed boost from whip swings is too small to notice and has no visual.
- **Bigger boost.** Increase it, with a larger increase at higher whip levels.
- **Visual effect.** Draw wind swoosh lines behind the character while boosted and moving. A stronger boost reads as a stronger effect.
- Numbers and look are left to the worker. Placeholder art (basic shapes). Report the chosen numbers.
- With the swing cooldown from #35, pressing as soon as a swing ends, or slightly later, should keep the boost stacks.

## Module

`game` (`tuning.ts` speed boost values, `speed-boost.test.ts`), `rendering` (the effect), `GAME_DESIGN.md` speed lines.
