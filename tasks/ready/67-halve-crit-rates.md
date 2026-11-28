# 67: All critical chances halved

Status and dependencies: [`TODO.md`](../../TODO.md).

## Ticket

- **Half the crit chance.** Every critical rule has half its current chance. The multiplier of each rule is unchanged.

## Current state

- Critical rules are in `tuning.critical` (`src/game/tuning.ts`, around line 757):
  - `clodTokens` 10%, `clodMotivation` 10%, `enemyDamage` 10%, `progress` 5%, `trollDrain` 10%.
- `whipLevelMod` (`chancePerStep` 0.25) raises each rule's chance per whip level, as a fraction of the base chance. Halving the base chances therefore halves the scaled chances too, with no change to `whipLevelMod`.
- Rolls are in `src/game/critical.ts`.

## Missing

- Confirm that `whipLevelMod.chancePerStep` should stay as it is (the working assumption), so the rule is simply "half of everything".

## Module

`game` (`tuning.ts` values and its tests if they check the old numbers).

## Done when

- `clodTokens`, `clodMotivation`, `enemyDamage`, `trollDrain` have chance 0.05 and `progress` has chance 0.025.
- Multipliers are unchanged.
- Tests in `game` (`critical.test.ts`, and any test that pins the old chances) pass with the new values or are updated.
- Over a long run, critical hits per event are about half what they were at the same whip level.
