# Apartment plan (ticket #28 experiment)

The office is Jayson's run-down stilt-house apartment by the water. Original floor plan; it only
borrows a room list typical of such a house. World units; 1 tile = 32. Origin top-left. The map is
600x800.

## Rule: walls block, the rest is looks

Walls, railings and locked rooms **block every character** (#48): the Maestro, Clods, subagents, trolls
and DMCA agents. Openings are gaps they walk through (there are no doors), and characters find paths
round the walls. Walls, railings and openings are one data source,
`src/core/house/apartment-house.ts`, read by drawing, collision and this plan's preview tool. Floors,
windows and furniture are **decoration**: no collision and no game logic (Jayson is the exception
for game logic, see below).

The whole apartment is always drawn. Each office level opens the next room; the rooms still closed
(`src/scenes/office-rooms.ts`) are covered with a dark translucent "locked" overlay (dusk purple
`#1a1023` at ~70 %). Beside the house and porch: sand (`FLOOR_SAND`). Above the concrete deck: water
(`FLOOR_WATER`) with a moored boat.

## Rooms

| Room | Level | Rect (x, y, w, h) | Floor |
|---|---|---|---|
| Main room | 1 | 152, 224, 304, 480 | `FLOOR_WOOD` |
| Porch (open, wooden) | 1 | 192, 704, 224, 96 | `FLOOR_DECK` |
| Kitchen | 2 | 456, 224, 144, 240 | `FLOOR_KITCHEN` |
| Upper deck (wooden, grill) | 3 | 0, 112, 600, 112 | `FLOOR_DECK` |
| Bedroom | 4 | 0, 464, 152, 240 | `FLOOR_CARPET` |
| Concrete deck (by the water) | 5 | 0, 0, 600, 112 | `FLOOR_CONCRETE` |
| Server room | 6 | 0, 224, 152, 240 | `FLOOR_WOOD` |
| Toilet | 6 | 456, 464, 144, 240 | `FLOOR_BATH` |

Floor tiles are aligned to the world grid (tile origin at multiples of 32) and clipped to the room
rect, so a room edge that is not on the grid simply cuts a tile.

## Walls and openings (drawn in code, Hotline-style)

Interior walls are 8 units thick, centred on the shared room edge: a dark core (`o`) with a 2-unit
light trim (`E`) on both sides and a square post cap (`F` with `O` outline) at each end and corner.
The house's front, back and side walls are the same, 12 thick. Openings are 100 wide; the post caps
(10 wide on interior walls) leave 90 clear, far more than the biggest troll (radius 26) needs.
Collision blocks each wall piece with its post caps.

| Between | Line | Gap |
|---|---|---|
| Concrete deck / upper deck (two stairs up from the concrete) | y = 112 | x 32-132 and x 468-568 |
| Upper deck / main room | y = 224 | x 270-370 |
| Server room / main room | x = 152 | y 356-456 |
| Main room / kitchen | x = 456 | y 332-432 |
| Server room / bedroom | y = 464 | x 26-126 |
| Bedroom / main room | x = 152 | y 560-660 |
| Main room / toilet | x = 456 | y 576-676 |
| Main room / porch | y = 704 | x 254-354 |
| Porch front (stairs down) | y = 791 | x 254-354 |

Railings (`RAILING_H` / `RAILING_V`, drawn with the rail exactly on the blocking band) edge the upper
deck (above and at both sides) and the porch (both sides and front). Stairs are three wood steps.

## Fixed game objects

- TV: x 170-250, y 244-268 → `TV_STAND` (96x32) under it, in the main room's top-left corner. The
  coffee table and then the sofa (`SOFA_BACK`, seen from behind) stand below it.
- Drum kit: x 384-448, y 244-284, main room's top-right corner → `DRUM_KIT` fills these bounds.
- Jayson: x 268-300, y 308-340, beside the table (see below).
- Every Clod desk (48x32) → `WORK_DESK` (animated) fills its bounds.

## Clod desks (one new desk per level; the toilet has none)

| Desk | Level | centreX, top | Room |
|---|---|---|---|
| 1 | 1 | 304, 468 | Main room |
| 2 | 2 | 528, 320 | Kitchen |
| 3 | 3 | 456, 136 | Upper deck |
| 4 | 4 | 76, 576 | Bedroom |
| 5 | 5 | 168, 32 | Concrete deck |
| 6 | 6 | 76, 316 | Server room |

Each must stay inside its level's room, clear of the fixed objects and of each other by more than the
player's diameter (20). The Clod (32x32, back view) sits in front of its desk: its seat is 8 below the
desk's bottom edge (`placeSeat` in `src/scenes/desk-place.ts`), so furniture also keeps clear of the
strip down to 24 below each desk.

## Furniture

Placements are in `src/rendering/apartment/furniture.ts`; `apartment-layout.test.ts` keeps them off
the walls, the openings, the entrances and the fixed objects. The aquarium (`AQUARIUM`, 32x64) stands
against the main room's right wall, between the kitchen and toilet openings.

## Entrances

DMCA agents and tutorial visitors appear on the porch (centre 304, 746) and, from level 3, also on
the upper deck (centre 304, 170).

Trolls appear on the porch; from level 3 also in the top corners of the upper deck (centres 40, 153
and 560, 153); from level 5 also on the boat (centre 348, -32, above the floor), from which they
walk down onto the concrete deck.

## Jayson (NPC, sells the office upgrade)

`JAYSON_IDLE` (4 frames, 4 fps) standing at 268,308, beside the TV corner, facing the room. Draw him in
the normal depth-sorted figure list (sortY = his feet). No collision. He is an interactable
(`office.jayson` in the game state) with a name tooltip, and he offers the office upgrade.
