# Phase 2: tokens and tiers

The idea is clear; a few values or rules need a decision first. Ticket details only. Status, owner and dependencies are in [`TODO.md`](../TODO.md).

### J6: Flat prices per level for desks, Clods and tier upgrades
- Today every purchase grows exponentially: `shop.priceGrowth` (1.5) per Clod bought, `shop.deskPriceGrowth` (1.6) per desk bought, `shop.tierUpgradePriceGrowth` (1.4) per tier upgrade out of a tier. Replace this with flat prices per level.
- Desks: every desk costs the same within one level, no matter how many are already bought. The price rises only when the level rises.
- Clods: every new Clod costs the same within one desk level. The price rises with the desk level.
- Claude tier upgrades: each upgrade out of a tier has one flat price. The price rises with the tier, so the first upgrade is cheapest, the second dearer, and so on (Free→Pro cheapest, Ultra dearest).
- All prices are variables in `game/tuning.ts`, not hard-coded constants, so they can be configured later. Use one value per level or tier (for example a list or a table), not a growth multiplier.
- Open: what "level" means for desks. Guess: the office level (`office`, bought at the Maestro's desk), so desks and Clods get pricier when the office is upgraded. Confirm this. Also confirm the tier upgrade prices and whether the start prices stay as they are.
- Whip upgrade prices (`whip.upgrade`) are not part of this ticket.
- Tests: buying a desk or Clod twice at the same level costs the same; a price changes only when its level changes.
