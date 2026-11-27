# 34: Floating number layering, and remove motivation floaters

Status and dependencies: [`TODO.md`](../TODO.md).

## Ticket

- **Remove motivation floating numbers.** Drop the `motivation-gain` and `motivation-loss` kinds: no "+20" or "-10" pop-ups. The motivation bar above Claude's head already shows this, so the numbers are redundant.
- **Stacking order, bottom to top:** tokens, then damage. Damage is drawn over tokens, so when they overlap, damage covers tokens. Motivation no longer has a number, so nothing sits below tokens except progress (see below).
- **Progress:** not in the request. Default: progress pops stay under tokens (drawn first), so the order is progress, tokens, damage.
- Layering is draw order only. Lifetime, motion and size rules do not change.

## Module

`rendering` (draw order in `floater-commands.ts`; kinds and baselines in `floater.ts` and `floater-store.ts`), `scenes` (drop the motivation keys from `floaterBaselines` in `office-scene.ts`). Tests in `floater-commands.test.ts` and the store tests are updated for the new order and the removed kinds.

## Open

1. Confirm the default for progress: under tokens, or somewhere else.
2. Floating number sizes use a rolling average per kind (`rendering/baseline-tracker.ts`), which includes motivation baselines. Drop those with the motivation kinds.

## Answers (2026-11-27)

Draw order, bottom to top: progress, tokens, damage. Drop the motivation baselines.
