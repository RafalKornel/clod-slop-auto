# 35: Whip starts small, longer cooldown, bigger by level 4

Status and dependencies: [`TODO.md`](../TODO.md).

## Ticket

- **Start smaller.** The starting whip (level 0) has a smaller reach and a smaller swing area than it does now.
- **Longer cooldown at the start.** The starting cooldown is bigger than it is now, so the start whip is slower to swing again.
- **Grow per level.** Each upgrade level increases the reach (radius) and the swing area.
- **Faster per level.** Each upgrade level decreases the cooldown. By level 4 the cooldown is clearly shorter than the start.
- **More noticeable.** The difference between levels should be easy to see and feel in play. Tune the steps so that level 4 reads as a clear upgrade over level 0.
- Stats and tuning values are left to the worker, within the rules above. Report the chosen numbers in the handoff note.

## Module

`game` (`tuning.ts` for the whip values, the cooldown comment at line 142; `whip-stats.ts` for the per-level stats). Tests in `whip-stats.test.ts` cover the new start values, the growth per level and the cooldown drop by level 4.

## Open

1. Relation to #17: this ticket only tunes the existing stats. The look and the full progression design stay in #17.
