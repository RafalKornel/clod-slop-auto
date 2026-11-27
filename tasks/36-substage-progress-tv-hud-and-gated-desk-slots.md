# 36: Sub-stage progress on the TV and HUD, and desk slots gated by milestones

Status and dependencies: [`TODO.md`](../TODO.md).

## Ticket

### 1. Show the sub-stage progress

- Today the TV (`TvPanel`) shows the stage list, the whole percent and the milestone list. The top-left `ProgressHud` shows the stage name, a bar and the percent.
- The TV shows the **percent as a large number** and the **current sub-stage** (the milestone being worked towards, for example `4K`, `120 FPS`, `Ray tracing` in the last stage).
- The TV panel is **bigger**, so the number and the sub-stage read at a glance.

### 2. Top-right HUD (GTA style)

- Add a top-right box, same look as the existing top-left HUD boxes (`hud-styles.ts`).
- It shows: **tokens** and **tokens per second** (today in `TokenCounter`, moved here or shown with it), and the **stage information**: stage name, the percent, and the current sub-stage.
- The top-left `ProgressHud` keeps its current content unless the worker finds that it duplicates the new box. Default: keep it.

### 3. Desk slots gated by milestones

- The player starts with **2 desks and 4 slots** (level 1 layout, as in `scenes/office-layout.ts`). The 4 starting slots are open from the start.
- Each **desk extension** (office level) adds **4 new slots**.
- Each slot **unlocks only when its sub-stage is reached**. Slots open in layout order, one per milestone. The first milestone (25% of stage 1) opens the first gated desk slot, the next milestone the next, and so on through all 20 milestones.
- A locked slot is not shown as buyable. It is not solid and cannot be bought until open.

## Modules

- `ui`: `TvPanel.tsx` (bigger number and sub-stage), `tv-model.ts` (sub-stage label and percent), `Hud.tsx` and `hud-styles.ts` (top-right box), `ProgressHud.tsx`.
- `rendering`: `tv.ts` (in-world TV screen, so the in-world screen shows the sub-stage too), `desk-spots.ts` (locked spots not drawn as buyable).
- `game`: `buy-desk.ts` (reject a locked spot with a reason), `office-levels.ts` (spot counts per extension).
- `scenes`: `office-layout.ts`, `office-levels.ts` (the 4 starting slots and the 4-per-extension layout).
- `core`: the unlocked-slot state lives in `core/state/office.ts`. **This is a shared contract change**, so per the handoff protocol it needs its own ticket. Split it out before the `core` part starts.

## Open

1. Reading used here: "desk extension" = one office level, which adds 4 slots. Confirm this, or say if an extension should add something else.
2. Confirm: the 4 starting slots are open from the start, and milestones only open the gated slots.
3. Current layout has 10 spot placements across the 5 levels. Confirm whether the 4-per-extension rule replaces these counts, or whether they stay and only the unlock timing changes.
4. Office-level purchases today add spots directly. Confirm they still add spots, but only as locked until their milestone.
5. Sub-stage naming on the TV: use the milestone label as is (`4K`, `120 FPS`), or add the stage prefix.

## Answers (2026-11-27)

- One office level (levels 2-5) adds 4 gated slots; level 5 is trimmed from 5 spots to 4. The 4 level 1 slots are open from the start: 20 slots, 16 gated.
- Milestones 1-16 open the gated slots in layout order. The last 4 open nothing. A slot from a level bought after its milestone is open on purchase.
- One top-right box with tokens, tokens per second, stage name, percent and the milestone label as is; the nearby-object panel stays below it. The top-left box is unchanged.
- The `core` part is #37.
