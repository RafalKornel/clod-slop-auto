import { distance, type Vec2 } from '../core'
import { seesClearly, type NavGraph } from './nav-graph'

/**
 * The shortest walking distance from every corner point of a graph to one goal, and the point to
 * head for next on the way (`-1`: straight to the goal; unreachable points cost `Infinity`).
 * `hints` remembers, per small square of the floor, which corner point the shortest path from the
 * square's centre starts at (see `find-path.ts`); it fills in as bodies pass.
 */
export type GoalField = {
  readonly toGoal: readonly number[]
  readonly next: readonly number[]
  readonly hints: Map<number, number>
}

/** Fields kept per graph: many bodies head for the same goal step after step. */
const FIELDS_PER_GRAPH = 512
const FIELDS = new WeakMap<NavGraph, Map<string, GoalField>>()

/** Dijkstra outwards from the goal over the graph's corner points. Ties go to the lower index. */
function buildField(graph: NavGraph, goal: Vec2): GoalField {
  const { nodes, links } = graph
  const toGoal = nodes.map((node) => (seesClearly(graph, node, goal) ? distance(node, goal) : Infinity))
  const next = nodes.map(() => -1)
  const done = nodes.map(() => false)
  for (;;) {
    let current = -1
    let currentCost = Infinity
    toGoal.forEach((value, index) => {
      if (!done[index] && value < currentCost) {
        current = index
        currentCost = value
      }
    })
    if (current < 0) break
    done[current] = true
    for (const link of links[current] ?? []) {
      const through = currentCost + link.cost
      if (!done[link.to] && through < (toGoal[link.to] ?? Infinity)) {
        toGoal[link.to] = through
        next[link.to] = current
      }
    }
  }
  return { toGoal, next, hints: new Map() }
}

/**
 * The goal field of `graph` for `goal`, built once and then reused while bodies keep heading for
 * the same goal. Only a cache: the field depends on nothing but the graph and the goal.
 */
export function goalField(graph: NavGraph, goal: Vec2): GoalField {
  const byGoal = FIELDS.get(graph) ?? new Map<string, GoalField>()
  FIELDS.set(graph, byGoal)
  const key = `${goal.x},${goal.y}`
  const cached = byGoal.get(key)
  if (cached !== undefined) return cached
  const field = buildField(graph, goal)
  if (byGoal.size >= FIELDS_PER_GRAPH) {
    const [oldest] = byGoal.keys()
    if (oldest !== undefined) byGoal.delete(oldest)
  }
  byGoal.set(key, field)
  return field
}
