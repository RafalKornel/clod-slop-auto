# 63: TV rework: colours, layout and graphics

Status and dependencies: [`TODO.md`](../../TODO.md).

## Ticket

- **New colours.** The TV uses a new colour scheme.
- **Cleaner layout.** The TV's contents are arranged more clearly.
- **Better graphics overall.** The TV looks more polished. Placeholder pixel art and basic shapes only, per the project rules.

## Current state

- The TV in the office is drawn in `src/rendering/tv.ts` (`tvCommands`, with `tvSubStage`, `tvPercent` and `tvBarFraction` in the same file) and the TV stand in `src/rendering/tv-stand.ts`.
- The TV panel in the HUD is `src/ui/TvPanel.tsx`, with its model in `src/ui/tv-model.ts`.
- Colours come from `src/rendering/palette.ts`.

## Missing

- Which TV this covers: the office TV (`rendering/tv.ts`), the HUD TV panel (`ui/TvPanel.tsx`), or both. Working assumption: the office TV only.
- Colour direction: keep the current palette with new values, or a new scheme (the user gives the colours or a mood).
- Layout target: which items move, and what is shown on the screen.

## Module

`rendering` (office TV and stand), `ui` (TV panel, only if it is in scope), `assets` if sprites change.

## Done when

- The TV uses the new colours from the palette and the new layout.
- Text on the TV stays readable at the sizes used in the game.
- The data shown (sub-stage, percent, bar) is unchanged, and the existing `tv-model` and `tv` tests still pass or are updated for the new layout.
- Checked by hand in the game; no screenshots or browser testing unless asked.
