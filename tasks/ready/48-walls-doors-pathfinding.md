# 48: Walls, wider doors and pathfinding

Status and dependencies: [`TODO.md`](../../TODO.md).

## Ticket

- **Every character collides with walls.** The player, Clods, subagents, trolls and DMCA agents cannot walk through walls. Enemies and Claudes stop at them.
- **Wider doors between rooms.** Doorways between rooms are wider, so characters pass without squeezing.
- **Pathfinding.** Enemies chase Claudes around walls and furniture by following a path, not a straight line. Today they get stuck against walls while chasing. The same path logic also serves Clods and subagents when they move to a target.
- **One ticket, two parts in one change.** Walls and pathfinding ship together, because pathfinding needs the walls to plan around.

## Current state

- `src/core/state/office.ts`: the office has a walkable floor, and everything outside is wall. There are no wall rectangles inside a room.
- `src/physics/collision.ts`: a circle is kept inside bounds and pushed out of solid rectangles along the shortest way.
- `src/rendering/apartment/walls.ts` and `rooms.ts` draw the walls and rooms. The drawn layout and the collision layout are separate and can drift apart.
- Enemies and subagents have their own movement in `src/physics/` (for example `subagent-movement.ts`, `roam.ts`). Nothing plans a route around walls.

## Assumptions

- The wall and door layout is one data source that both drawing and collision read.
- The first version uses a grid (tile) based path search such as A* over the walkable floor. The grid size is a tuning value.
- Doors keep their current positions and only get wider.

## Module

`physics` (collision against wall rectangles, path search, movement that follows a path), `rendering/apartment` (drawing uses the same layout data), `game` (where enemies choose their target). **Core rule:** adding the wall and door layout to `core` state is a `core` contract change. Per `TODO.md` rule 3 it needs its own ticket. If the layout cannot stay in `physics` or `game`, the coordinator splits that part out before a worker starts.

## Done when

- The player, Clods, subagents, trolls and DMCA agents never end a frame inside a wall.
- A troll chasing a Clod on the other side of a wall reaches it by a route through a door.
- Doors are wider than today, and drawing matches collision.
- Tests in `physics` cover wall collision, the path search (including no route and a blocked route), and an enemy that is chasing across a wall.
- The headless game still runs with the same seed. Its output changes only where walls now block movement.

## Decisions (2026-11-28, user)

- Only walls and deck railings block. Furniture stays walk-over; the drum kit keeps blocking the player as now.
- The core split (rule 3) is handled by the coordinator as a separate first step of this work.
