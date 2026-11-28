import { pushCircleOut, type Office, type Vec2 } from '../core'
import { findPath } from './find-path'
import { navGraphFor, type Blockers } from './nav-cache'
import { seesClearly } from './nav-graph'

/**
 * The points a body of `radius` at `from` heads for, in order, to reach `goal` around `blockers`:
 * just `[goal]` when the straight line is clear (as before walls existed). Otherwise the shortest
 * path to the nearest spot to `goal` where the body fits (a goal inside a wall is moved out of
 * it). Null when there is no route at all.
 */
export function findRoute(
  office: Office,
  from: Vec2,
  goal: Vec2,
  radius: number,
  blockers: Blockers,
  clearance: number,
): readonly Vec2[] | null {
  const graph = navGraphFor(office, radius, blockers, clearance)
  if (seesClearly(graph, from, goal)) return [goal]
  const start = pushCircleOut(from, radius, graph.solids, graph.bounds)
  const end = pushCircleOut(goal, radius, graph.solids, graph.bounds)
  return findPath(graph, start, end)
}

/**
 * Like `findRoute`, but with no route at all it is `[goal]`, so the body walks straight and
 * slides along the walls in its way instead of standing still.
 */
export function routeTo(
  office: Office,
  from: Vec2,
  goal: Vec2,
  radius: number,
  blockers: Blockers,
  clearance: number,
): readonly Vec2[] {
  return findRoute(office, from, goal, radius, blockers, clearance) ?? [goal]
}
