# 44: Rebalance into levels with sub-levels, tokens from tens to trillions

Status and dependencies: [`TODO.md`](../../TODO.md).

## Idea (user's words, condensed)

- The game is not balanced yet. Adding the next level (#43) and the changes since then make the numbers drift, so the whole economy needs a rebalance.
- Model it on Scritchy Scratchy (Steam app 3948120): a main level made of sub-levels. Progress in the main level comes only from finishing its sub-levels, like Scratch panels: you get a set of panels, scratch money up panel by panel, finish one, get the next.
- The gap between levels is exponential, but the feel within a level is incremental.
- **Token scale per level:**
  - Level 1: tens to thousands, maybe tens of thousands of tokens.
  - Level 2: millions.
  - Level 3: billions.
  - Final level: trillions. Trillions is the target ending.
  - The whole game spans tens or hundreds up to trillions.
- **Level 1 cost:** buying every upgrade in level 1 should cost roughly tens of thousands of tokens.
- **After that:** the player generates thousands of tokens quickly.
- **To move on:** the player pushes from tens of thousands to millions, then on to billions and trillions. Each level's target is much larger than the last.
- **Pace:** a run should take about 15 minutes at best. It should not be long or painful.
- **Level 1 has a tutorial.** It is slower and introductory (see #13).
- **Final level:** total chaos and mayhem, with trillions as the big goal.
- **Feel:** the whip (#14, #17, #40) makes whipping fun, and the numbers and visual effects sell the growth.

## Module

`core` (tuning values and the level or sub-level data: a contract change, so it needs its own step), `game` (level and sub-level progression, cost curve, goal checks), `ui` (sub-level progress display and big-number formatting for tens to trillions). `GAME_DESIGN.md` needs an update: section 5 (the stage table) and section 7 (economy and prices). Those prices are flat per level today, so this ticket changes that rule.

## Open

1. How levels map to the stages in section 5, and how many sub-levels each level has.
2. Level boundaries: the token target for each sub-level, and its exact range from tens to trillions.
3. Upgrade costs for level 1, which should total about tens of thousands of tokens.
4. Whether to keep the flat prices per office level (section 7) or add a per-level cost curve.
5. Tutorial length on level 1 (ties in with #13).
6. Number display: how tokens are written from thousands to trillions, and whether this uses the `+N` pop-ups and the HUD (section 9).
7. Target run length: about 15 minutes, and how a playtest measures it.

## Done (2026-11-27)

Six stages with one office level each, one desk per office level, whip upgrades locked behind stages, income multiplied by tier, whip and office level, tokens-held progress, K/M/B/T numbers, troll swarms. Current numbers: `GAME_DESIGN.md` and `src/game/tuning.ts`. Tuned with a scripted bot (wins in about 12.5 to 14.5 game minutes) and one Haiku playtest (about 18).

Remaining: the user's own playtest of the numbers, and the tutorial on level 1 (#13).
