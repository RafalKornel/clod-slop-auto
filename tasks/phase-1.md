# Phase 1: HUD and playtest fixes

Playtest and tuning; the other tickets are in [`done.md`](done.md). Ticket details only. Status, owner and dependencies are in [`TODO.md`](../TODO.md).

### C3: Playtest and tune
- Open question: is whipping and juggling fun? Every number is still untuned.
- Recent change to tune against: troll health is now 100 (was 3), and a whip hit's damage to a troll equals the free-tier motivation refill in points (20 at level 0, +5 per whip upgrade level), so a troll takes about five hits at level 0.
- Also tune the flee radius and speeds (A6), the troll push (A7) and the progress pop-up interval (F2).
- The values live in `src/game/tuning.ts` (whip, troll, interaction, tiers, shop and progress), `src/scenes/office-levels.ts` (layouts and prices) and `src/physics/tuning.ts` (speeds).
- **Blocked (2026-11-27):** "is it fun" needs a person playing, so no tuning was done. To try: the new rate limits (J3) and, for J2, how many Clods one swing catches. In a rough simulation a swing from a free standing spot caught two or more Clods from about 21% of spots (13% on the old grid) and never three at whip level 0, because the third seat is just out of reach.

