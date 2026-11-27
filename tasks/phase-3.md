# Phase 3: game feel and onboarding

Needs design before implementation. Ticket details only. Status, owner and dependencies are in [`TODO.md`](../TODO.md).

### H1: Critical hits
- Basically every action can be critical: Clod whip, tokens, motivation, enemy hit and progress tick.
- Both the chance and the value are configurable per event type.
- Each is computed as `base * mod`: `base` comes from config, `mod` from game state. Example: a better whip yields more criticals and higher values.
- Open: the base numbers; which state feeds `mod` for each event type; whether one whip hit rolls once for the whole hit or separately for tokens and motivation; what counts as one progress tick (progress is applied every simulation step, but pops up every 0.5 s).
- A critical needs a flag on `clod-whipped`, `enemy-hit` and `clod-progressed`. That is a `core` contract change, so it needs its own step before the game and rendering work.
- Show a critical as its own floating number: a distinct colour and a larger size. Size already follows the value shown (`sizeScale` in `rendering/floater.ts`), so the critical look should add on top of that.
- Audio: a critical may want its own smack. Decide when the design is settled.

### I1: Floating number size with progression
- Sizes are ratios to a baseline per kind (`FloaterBaselines`, set in `scenes/office-scene.ts` from tuning). A regular size is +20 motivation, -10 motivation, 5 tokens, 1 damage and 1% progress.
- Today the baselines are fixed. Later stages and tiers pay out much more, so the baselines (or the size cap in `LOOK`) should rise with progression. The aim: numbers keep growing in value without growing on screen.
- Decide: baseline per stage, per tier, or a rolling reference; and whether the cap itself changes.

### A8: Whip look and feel and progression
- Look: the user says it is "not really whipping". Still open.
- Progression idea (inspired by God of War, PSP version):
  - Start whip: small reach, small cone radius, slow swing, and a cooldown of 0.5 s between swings.
  - Each upgrade level improves all of these: longer reach, wider cone, faster swing and a shorter cooldown.
  - The cooldown drops with every level. At the last level it is very minimal, so the player can spam.
  - Later levels also unlock the charge attack (TODO A10, phase 6).
- Consequence: the start whip is no longer freely spammable (A2). Spam comes with the upgrades.
- Open: "cone radius" is read here as the arc's width; confirm. How these stats (reach, arc, swing speed, cooldown) combine with the existing upgrade levels (range, refill, damage), and the cost per level. The look still needs its own design pass.

### A5: Tutorial
- The game is unreadable now. Explain each part: moving and whipping, motivation and fleeing, rate limiting, trolls, buying desks and Clods, tiers, the TV and stages, the Maestro's desk, tokens and office upgrades.
- Format (step-by-step first run, contextual hints, or both) is open.
- The player must see where tokens come from. A short line of text or an icon is enough.
