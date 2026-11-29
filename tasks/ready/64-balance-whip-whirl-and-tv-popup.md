# 64: Balance: upgrade prices, whip levels and whirl, TV popup

Status and dependencies: [`TODO.md`](../../TODO.md).

## Ticket

- **Upgrade prices by phase.** Raise the price of all upgrades. Playtest: a run entered phase 4 with 80M tokens and expected upgrades to cost tens of millions there (around 30 to 60M). Phase 3 also had every upgrade available, so its prices go up too.
- **Six whip levels (0 to 5).** The whip goes from 4 levels to 6 (0 to 5).
- **Whirl unlocks at whip level 1.** The whirl (today the charge spin, unlocked at level 2) moves to level 1.
- **Level 2: auto attack.** At whip level 2 the whip attacks on its own. The player can only dispatch the whirl.
- **Whip range** grows slightly per level: +5% / +7% / +10% / +13% / +15% / +25%.
- **Whirl range** grows: +50% / +100%. Whip range and whirl range each have their own dedicated numbers, not linked to each other.
- **TV popup.** The HUD TV panel gets a cleaner layout, uses the same font and progress colours as the other UI, and drops clutter.

## Current state

- Prices: `tuning.shop`, `tuning.office` and `tuning.whip.upgrade.prices` (whip 30K, 1M, 30M, 3B). Tier prices are in `GAME_DESIGN.md` section 7. Only the Clod price rises with buying, and no price rises with the phase.
- Whip: `tuning.whip.upgrade.maxLevel` is 4. Reach is 44 at level 0 and grows by a flat 12 per level (`rangeStep`).
- Whip moves: backhand unlocks at level 1 (`backhand.unlockLevel`), charge spin at level 2 (`charge.charged`, reach ×1.3), long charge at level 4 (`charge.overcharged`, reach ×1.75). `GAME_DESIGN.md` section 6 describes this.
- TV panel: `src/ui/TvPanel.tsx`, model in `src/ui/tv-model.ts`.
- Overlaps with #63 (TV rework), which leaves open whether the HUD panel is in its scope.

## Missing

- **Price curve.** Fixed numbers per upgrade, or a multiplier per phase? Does "all upgrades" include the next-Clod price?
- **Whip move list.** Does the backhand stay, move, or go? Do levels 3, 4 and 5 keep the current moves, and what does the long charge become?
- **Range percentages.** Six values for six levels, or five steps for levels 1 to 5? Each step on the current reach or on the base reach?
- **Whirl range.** Does +50% / +100% apply to the level 1 whirl only or to both charge levels? Is it a percentage of the current whirl reach or of the base reach?
- **TV popup scope.** Working assumption: the HUD panel only, office TV left to #63. What to remove when decluttering: a proposal from us, or a list from the user.
- **Font and colours.** Which UI element is the reference (working assumption: `src/ui/ProgressLine.tsx`).

## Module

`core` (whip max level and unlocks, if they live in the contracts), `game` (tuning, whip moves, reach), `ui` (shop prices, TV panel), `GAME_DESIGN.md`.

## Done when

- Prices match the agreed curve, with phase 4 at the agreed level.
- The whip has 6 levels (0 to 5). Whirl unlocks at level 1. Level 2 auto-attacks and only the whirl is manual.
- Range and whirl steps match the agreed numbers, all set in `tuning.whip`.
- The HUD TV panel uses the shared font and progress colours and shows only what was agreed.
- Tests in `game` and `core` cover the level unlocks, auto attack at level 2, and the reach numbers. Existing whip and shop tests are updated.
- `GAME_DESIGN.md` describes the new levels, moves and prices.
