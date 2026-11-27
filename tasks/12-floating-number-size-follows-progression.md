# 12: Floating number size follows progression

Status and dependencies: [`TODO.md`](../TODO.md).

## Ticket

- Sizes are ratios to a baseline per kind (`FloaterBaselines`, set in `scenes/office-scene.ts` from tuning). A regular size is +20 motivation, -10 motivation, 5 tokens, 1 damage and 1% progress.
- Today the baselines are fixed. Later stages and tiers pay out much more, so the baselines (or the size cap in `LOOK`) should rise with progression. The aim: numbers keep growing in value without growing on screen.
- Decide: baseline per stage, per tier, or a rolling reference; and whether the cap itself changes.
