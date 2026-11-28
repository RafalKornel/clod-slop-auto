# 65: Critical screen shake reduced by 50%

Status and dependencies: [`TODO.md`](../../TODO.md).

## Ticket

- **Half the shake on a critical.** The screen shake from a critical hit is 50% weaker than now. Normal hits are unchanged.

## Current state

- Whip hits make a screen kick (`src/rendering/whip-shake.ts`). A critical kick has strength `baseDistance * (1 + critRisePerLevel * whipLevel) * critMultiplier` (`WHIP_SHAKE` in `src/rendering/palette.ts`, `critMultiplier` 1.5). It lasts `seconds * critSecondsMultiplier`.
- Impacts (`src/rendering/impact.ts`, `IMPACT_LOOK`): the `huge` weight is used for critical events and has a screen shake of 2.6 world units over 0.32 s. The `heavy` weight is for normal hits and is not touched.

## Assumption

- "Crit screen shake" covers both the critical whip kick and the `huge` impact shake, because both shake the screen on a critical. Both are cut to 50% of their current strength. Duration is unchanged.

## Missing

- Confirm that both are meant. If only the whip kick is meant, leave the impact shake alone.

## Module

`rendering` (`palette.ts` values, and `whip-shake.ts` or `impact.ts` if the logic changes).

## Done when

- A critical whip kick peaks at half its current strength at every whip level.
- The `huge` impact shake peaks at half its current value (if confirmed).
- Normal hits (kick and `heavy` impact) are unchanged.
- Tests in `rendering` (`whip-shake.test.ts` and `impact` tests) cover the new critical strength.
