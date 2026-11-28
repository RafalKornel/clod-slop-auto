# Apartment plan (ticket #28 experiment)

The office becomes Jayson's run-down stilt-house apartment. Original floor plan; it only borrows a
room list typical of such a house. World units; 1 tile = 32. Origin top-left.

## Rule: walls block, the rest is looks

Walls and the deck railings **block every character** (#48): the Maestro, Clods, subagents, trolls and
DMCA agents; doors are gaps they walk through, and characters find paths round the walls. The layout is
one data source, `src/core/house/apartment-house.ts`, read by drawing, collision and this plan's preview
tool. Rooms, floors, windows and furniture are **decoration**: no collision and no game logic (the drum
kit still blocks the Maestro, and Jayson is the exception for game logic, see below).
The office levels keep growing `office.bounds` exactly as today (640x360 up to 1120x540); each level's
new strip of floor is a new room, and the level's new desk moves into that room. The walls are the
same at every level; only those inside the current floor matter.

The whole apartment is always drawn. Floor outside the current `office.bounds` is covered with a
dark translucent "locked" overlay (dusk purple `#1a1023` at ~70 %), so the next rooms are hinted.
Outside the house: sand (`FLOOR_SAND`).

## Rooms

| Room | Level | Rect (x, y, w, h) | Floor |
|---|---|---|---|
| Living room | 1 | 0, 0, 640, 360 | `FLOOR_WOOD` |
| Kitchen | 2 | 640, 0, 160, 360 | `FLOOR_KITCHEN` |
| Back deck (outdoor) | 3 | 0, 360, 800, 90 | `FLOOR_DECK` |
| Bedroom | 4 | 800, 0, 160, 450 | `FLOOR_CARPET` |
| Shed / carport (under the house) | 5 | 0, 450, 960, 90 | `FLOOR_CONCRETE` |
| Bathroom | 6 | 960, 0, 160, 192 | `FLOOR_BATH` |
| Den | 6 | 960, 192, 160, 348 | `FLOOR_WOOD` |

Floor tiles are aligned to the world grid (tile origin at multiples of 32) and clipped to the room
rect, so a room edge that is not on the grid simply cuts a tile.

## Walls and doors (drawn in code, Hotline-style)

Interior walls are 8 units thick, centred on the shared room edge: a dark core (`o`) with a 2-unit
light trim (`E`) on both sides and a square post cap (`F` with `O` outline) at each end and corner.
The outer wall of the whole house is the same, 12 thick. Door gaps are 80 wide (48 before #48, widened
around the same centres); the post caps (10 wide on interior walls) leave 70 clear, room for the biggest
troll (radius 26). Collision blocks each wall piece with its post caps. Draw a door leaf as a thin wood
(`h`) bar swung open at 90 degrees from one side of the gap.

| Wall | Door gap |
|---|---|
| Living / kitchen, x = 640 | y 128-208 |
| Living / deck, y = 360 | x 280-360 (the level-1 entrance is here) |
| Kitchen / deck, y = 360 | none |
| Kitchen / bedroom, x = 800 | y 264-344 |
| Deck / shed, y = 450 | x 704-784 (stairs down: draw 3 wood steps) |
| Bedroom / shed, y = 450 | none |
| Bedroom / den, x = 960 | y 284-364 |
| Bathroom / den, y = 192 | x 1000-1080 |
| Deck outer edge | `RAILING_H` / `RAILING_V` instead of a wall: a railing line drawn with its rail exactly on the blocking band (left edge x = 0, 16 thick; above the shed y = 450, 18 thick) |

## Fixed game objects (positions unchanged)

- TV: x 280-360, y 16-40 → put `TV_STAND` (96x32) at x 272, y 12 under it.
- Drum kit: x 40-104, y 128-168 → `DRUM_KIT` sprite (64x40) fills these bounds.
- Jayson: x 552-584, y 72-104 (see below).
- Every Clod desk (48x32) → `WORK_DESK` (2-frame animation) fills its bounds.

## Clod desks (one new desk per level, now one per room)

| Desk | Level | centreX, top | Room |
|---|---|---|---|
| 1 | 1 | 240, 100 | Living room (unchanged) |
| 2 | 2 | 720, 160 | Kitchen |
| 3 | 3 | 560, 376 | Back deck |
| 4 | 4 | 880, 220 | Bedroom |
| 5 | 5 | 320, 468 | Shed |
| 6 | 6 | 1040, 300 | Den |

Each must stay inside its level's bounds, clear of the fixed objects and of each other by more than the
player's diameter (20), and its seat must not sit on a wall line. The Clod (32x32, back view) sits in front
of its desk: its seat is 8 below the desk's bottom edge (`placeSeat` in `src/scenes/desk-place.ts`), so
furniture also keeps clear of the strip down to 24 below each desk.

## Furniture (sprite top-left positions, approximate; adjust so nothing overlaps a desk, a door gap or a fixed object)

Living room: `TERRARIUM` 8,16 · `BOOKSHELF` 128,12 · `SOFA_TROPICAL` 448,12 · `SIDE_TABLE_LAMP` 416,12 ·
`ARMCHAIR_RATTAN` 576,24 · `RUG_STRIPES` 448,56 · `COFFEE_TABLE` 464,72 · `POTTED_PALM` 600,316 and 8,316 ·
`PLANT_HANGING` 600,180 · `CEILING_FAN` centred at 320,200 (drawn above characters, 50 % alpha) ·
`RUG_ROUND` under the player's start 288,218.

Kitchen: along the top wall `FRIDGE` 640 · `COUNTER` 672 · `SINK_COUNTER` 704 · `STOVE` 736 · `COUNTER` 768
(all y 8) · `MICROWAVE` on the last counter · `DINING_TABLE` 680,260 · `TRASH_CAN` 648,320.

Back deck: `GRILL` 24,372 · `COOLER` 64,380 · `DECK_CHAIR` 112,376 and 152,376 · `FLAMINGO` 240,400 ·
`POTTED_PALM` 760,372.

Bedroom: `BED` 888,16 · `NIGHTSTAND` 856,16 · `WARDROBE` 816,392 · `DRESSER_TV` 816,96 (against the left wall,
or rotate the idea: keep it simple) · `RUG_ROUND` 864,300.

Shed: `WORKBENCH` 16,468 · `BOXES` 96,468 and 96,500 · `SURFBOARD` 160,462 · `OIL_DRUM` 600,480 ·
`BOAT_MOTOR` 640,480 · `WASHER` 900,470.

Bathroom: `TOILET` 972,16 · `BATH_SINK` 1008,16 · `BATHTUB` 1048,12.

Den: `SERVER_RACK` 1080,220 and 1080,252 · `CHAIR_OFFICE` 1000,460 · `BOOKSHELF` 1048,500 · `POTTED_PALM` 970,500.

## Jayson (NPC, sells the office upgrade)

`JAYSON_IDLE` (4 frames, 4 fps) standing at 552,72, beside the sofa, facing the room. Draw him in the
normal depth-sorted figure list (sortY = his feet). No collision. He is an interactable
(`office.jayson` in the game state) with a name tooltip, and he offers the office upgrade.
