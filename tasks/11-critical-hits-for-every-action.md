# 11: Critical hits for every action

Status and dependencies: [`TODO.md`](../TODO.md).

## Ticket

- Basically every action can be critical: Clod whip, tokens, motivation, enemy hit and progress tick.
- Both the chance and the value are configurable per event type.
- Each is computed as `base * mod`: `base` comes from config, `mod` from game state. Example: a better whip yields more criticals and higher values.
- Open: the base numbers; which state feeds `mod` for each event type; whether one whip hit rolls once for the whole hit or separately for tokens and motivation; what counts as one progress tick (progress is applied every simulation step, but pops up every 0.5 s).
- A critical needs a flag on `clod-whipped`, `enemy-hit` and `clod-progressed`. That is a `core` contract change, so it needs its own step before the game and rendering work.
- Show a critical as its own floating number: a distinct colour and a larger size. Size already follows the value shown (`sizeScale` in `rendering/floater.ts`), so the critical look should add on top of that.
- Audio: a critical may want its own smack. Decide when the design is settled.
