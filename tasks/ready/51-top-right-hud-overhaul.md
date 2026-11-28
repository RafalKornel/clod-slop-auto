# 51: Top-right HUD overhaul

Status and dependencies: [`TODO.md`](../../TODO.md).

## Ticket

The top-right corner gets a GTA-style layout and one unified style. The Claude icons stay first, at the top (`GAME_DESIGN.md` section 9). Below them, in this order:

1. **Tokens and income on one line:** the token count and the tokens per second (`tok/s`) together, for example `1.25K · +3/s`. Keep the big-number format from section 9.
2. **Current progress on one line:** the stage, the percent and the current sub-stage, written so it reads easily.
3. **DMCA progress:** progress that a DMCA agent is stealing at the TV is shown here while it happens (today it only shows as floating numbers every 0.5 s).
4. **Actions:** the interaction panel, below the stats and above the characters. Its wording is short and clear:
   - Upgrade a Clod: `Upgrade` (not `Upgrade to XX` in Clods).
   - Office upgrade: `Upgrade` (not `Upgrade office...`).
   - Locked item: `Locked` (not `Finish XY to unlock`). The unlock condition is shown in a tooltip or a second line, not in the button.

**Two styles:**
- **Boxed:** each block sits on a background, as the token box does now.
- **Plain:** no background; text and icons sit directly on the game view.
- Both styles use the same layout and the same type. A toggle in the debug menu switches between them. Default: plain.

**Tutorial:** the short wording above, and what `Locked` means and how to unlock, must be explained in the tutorial. Those explanations are recorded here and are added to #13 when it is built. Ticket #13 is in the backlog, so this ticket does not wait for it.

## Current state

`GAME_DESIGN.md` section 9 describes the current parts: the Claude icons, one token box, the progress box (top-left) and the interaction panel under the token box. The debug menu already has toggles (for example the recursion toggle, `O`).

## Missing

- The exact plain-style look (text outline or shadow for readability over the game view).
- The tutorial copy for the four actions and `Locked` (goes to #13).

## Module

`ui` (HUD layout, both styles, the actions panel and the debug menu toggle). `game` provides the DMCA steal progress as data; `ui` only reads it. Do not change `core` contracts here; if the HUD needs new data, split that into its own ticket.

## Done when

- The top-right corner shows, top to bottom: Claude icons, tokens with `tok/s` on one line, progress on one line, DMCA steal progress while it happens, then the actions.
- The actions read `Upgrade` and `Locked` as above.
- The debug menu switches between boxed and plain styles; the choice is kept for the session.
- The tooltip or second line for a locked item states the unlock condition.
- Tests cover the HUD data mapping (text for each action state and the DMCA progress line); the look is checked by hand.

## Review changes

- The top-left progress box is removed (its styles and component too). Progress moves into the top-right column.
- Progress is two lines: `Phase N: Name`, then `Y% · Z%/s · SubName`, with the sub-stage smaller and faded.
- Tokens read `Tokens: N · +Y/s`, with the rate smaller and faded.
- One box wraps the whole top-right column (Claude icons, tokens, progress, DMCA line, actions). Boxed style paints it; plain style does not. The stat lines have no box of their own. The actions panel still takes pointer events; the rest of the column does not.
- Plain style: one soft, rounded dark shadow behind the whole column, even throughout, for readability over uneven textures.
- Action buttons and locked upgrades have no border. Upgrades name what changes (`Upgrade Free → Pro`). Conditions name their kind (`Finish current phase to unlock`). The E key is a solid keycap. This replaces the short wording and the tooltip above.
- A locked upgrade reads `Clod upgrade locked` (or `Building`, `Whip`), without the change; maxed items read `… fully upgraded`.
- The Clod tooltip is removed.
- Progress layout replaced: `Phase: N - Name · Y% · Z%/s` on one line, then the sub-stage.
