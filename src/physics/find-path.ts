import { distance, type Vec2 } from '../core'
import { goalField, type GoalField } from './goal-field'
import { seesClearly, type NavGraph } from './nav-graph'

/** Side of the floor squares that share a first corner point (see `findPath`). */
const HINT_CELL = 8
/** Keeps square indices apart for any floor up to this many squares wide. */
const HINT_ROW = 1 << 16
/** A square whose centre has no route of its own: always search exactly. */
const NO_HINT = -1

/**
 * The corner point the shortest path from `from` starts at, or -1 with no route: the corner
 * points are tried in order of their total length (straight to the point, then the goal field),
 * and the first one the body can see wins. Ties go to the lower point index: deterministic.
 */
function firstCorner(graph: NavGraph, field: GoalField, from: Vec2): number {
  const { nodes } = graph
  const totals = nodes.map((node, index) => distance(from, node) + (field.toGoal[index] ?? Infinity))
  const order = nodes
    .map((_, index) => index)
    .filter((index) => (totals[index] ?? Infinity) < Infinity)
    .sort((a, b) => (totals[a] ?? Infinity) - (totals[b] ?? Infinity) || a - b)
  return (
    order.find((index) => {
      const node = nodes[index]
      return node !== undefined && seesClearly(graph, from, node)
    }) ?? -1
  )
}

/**
 * The first corner point for the square of the floor `from` is in: the one the exact search
 * picks from the square's centre, remembered in the goal field. It depends only on the graph, the
 * goal and the square, so remembering it never changes a result.
 */
function hintFor(graph: NavGraph, field: GoalField, from: Vec2): number {
  const column = Math.floor(from.x / HINT_CELL)
  const row = Math.floor(from.y / HINT_CELL)
  const key = row * HINT_ROW + column
  const known = field.hints.get(key)
  if (known !== undefined) return known
  const centre = { x: (column + 0.5) * HINT_CELL, y: (row + 0.5) * HINT_CELL }
  const hint = firstCorner(graph, field, centre)
  field.hints.set(key, hint < 0 ? NO_HINT : hint)
  return hint
}

/**
 * The last corner point on the path from `start` that the body at `from` can already see: a body
 * that has walked past its square's corner point skips it instead of turning back to it.
 */
function pullAhead(graph: NavGraph, field: GoalField, from: Vec2, start: number): number {
  let first = start
  for (;;) {
    const ahead = field.next[first] ?? -1
    const node = graph.nodes[ahead]
    if (node === undefined || !seesClearly(graph, from, node)) return first
    first = ahead
  }
}

/**
 * The shortest walk from `from` to `to` for the graph's body: the points to head for in order,
 * ending with `to` (just `[to]` when the straight line is clear), or null when there is no route.
 * Both ends must be where the body can stand (see `findRoute`).
 *
 * The first leg goes straight to some corner point, and from there the goal field (a Dijkstra
 * from the goal, kept while the goal stays) knows the rest. Bodies in the same small square of
 * floor start at the corner point found for the square's centre when they can see it, or at a
 * later one on its path that they can already see (`pullAhead`); otherwise the exact search runs.
 * So a step usually costs a few line checks per body. Paths near a square's edge may differ a
 * little from the exact shortest one; they are still clear and lead to the goal.
 */
export function findPath(graph: NavGraph, from: Vec2, to: Vec2): readonly Vec2[] | null {
  if (seesClearly(graph, from, to)) return [to]
  const { nodes } = graph
  const field = goalField(graph, to)
  const hint = hintFor(graph, field, from)
  const hinted = nodes[hint]
  const first =
    hinted !== undefined && seesClearly(graph, from, hinted)
      ? pullAhead(graph, field, from, hint)
      : firstCorner(graph, field, from)
  if (first < 0) return null
  const path: Vec2[] = []
  for (let index = first; index >= 0; index = field.next[index] ?? -1) {
    const node = nodes[index]
    if (node === undefined) break
    path.push(node)
  }
  path.push(to)
  return path
}
