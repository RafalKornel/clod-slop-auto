# Phase 2: tokens and tiers

The idea is clear; a few values or rules need a decision first. Ticket details only. Status, owner and dependencies are in [`TODO.md`](../TODO.md).

### J4: Tokens for killing a troll
- Defeating a troll pays tokens, with a token pop-up.
- Open: the amount, and whether it rises with stage or whip level. Make it configurable per enemy kind.
- Criticals on tokens (H1) should apply to this payout too.

### J5: Steady token income
- Tokens flow constantly. Each Clod yields a steady number of tokens per second, set by its subscription tier.
- The rate per tier is configurable (`tiers` in `game/tuning.ts`). No values given yet.
- Open: whether a Clod pays while fleeing, walking back or rate-limited (guess: only while working); whether whip payouts and prices are rebalanced; how the flow is shown without flooding the screen with pop-ups.
- Criticals (H1) may apply to this income.

### J6: Flat prices per level for desks, Clods and tier upgrades
- Today every purchase grows exponentially: `shop.priceGrowth` (1.5) per Clod bought, `shop.deskPriceGrowth` (1.6) per desk bought, `shop.tierUpgradePriceGrowth` (1.4) per tier upgrade out of a tier. Replace this with flat prices per level.
- Desks: every desk costs the same within one level, no matter how many are already bought. The price rises only when the level rises.
- Clods: every new Clod costs the same within one desk level. The price rises with the desk level.
- Claude tier upgrades: each upgrade out of a tier has one flat price. The price rises with the tier, so the first upgrade is cheapest, the second dearer, and so on (Free→Plus cheapest, Ultra dearest).
- All prices are variables in `game/tuning.ts`, not hard-coded constants, so they can be configured later. Use one value per level or tier (for example a list or a table), not a growth multiplier.
- Open: what "level" means for desks. Guess: the office level (`office`, bought at the Maestro's desk), so desks and Clods get pricier when the office is upgraded. Confirm this. Also confirm the tier upgrade prices and whether the start prices stay as they are.
- Whip upgrade prices (`whip.upgrade`) are not part of this ticket.
- Tests: buying a desk or Clod twice at the same level costs the same; a price changes only when its level changes.

### G1: Clod tiers tied to progress
- Each tier looks different on the Clod (placeholder art: a colour, badge or outline per tier is enough). The tooltip and prompt already show the tier name.
- Tier order is Free → Plus → Pro → Ultra. The request calls the third tier "Max", but `GAME_DESIGN.md` section 13a and the code (`SubscriptionTier` `'pro'`) say "Pro". Confirm the name before renaming anything.
- Unlock by progress: stage 1 offers only Free. Each later stage unlocks the next tier (stage 2 Plus, stage 3 Pro, stage 4 Ultra). This mapping is a guess; confirm it and whether a tier unlocks at the start of its stage or when it completes.
- Upgrade offers (`game/upgrade-clod.ts`, `core/tiers.ts`) must stop at the highest unlocked tier. Show the locked tier as not yet available, not as maxed.
- Tuning and prices stay in `game/tuning.ts` (C3).

### I2: Tier motivation capacity and depletion
- Higher Clod plans should start with a higher motivation level, but drain it faster. Today the tiers only lower drain (`drainMultiplier`), and every Clod starts at the same level (`shop.newClodMotivation`).
- Decide: the starting or maximum motivation per tier, and the drain multiplier per tier so the trade-off feels right. Tuning lives in `game/tuning.ts`; the tooltip and tier names in `rendering` and `ui` show the new values.
