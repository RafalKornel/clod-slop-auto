import { distance, segmentCrossesRect, segmentRectDistance, type Rect, type Vec2 } from '../core'

/**
 * How far a straight line may pass inside a body's radius of a solid and still count as clear.
 * Collision slides the body along that last half unit, so paths need not keep a wider berth.
 */
const SLACK = 0.5

/** A step from one corner point to another that a body can walk in a straight line. */
type Link = { readonly to: number; readonly cost: number }

/**
 * Where a body of one radius can walk among a fixed set of solids: the floor its centre must stay
 * on, and the corner points a path turns at (the corners of the solids grown by the radius and a
 * little clearance), with every straight, clear step between two of them. Shortest paths among
 * rectangles turn only near their corners, so this graph gives smooth, any-angle paths (no grid
 * zigzag) and stays small: four points per solid at most (34 for the whole apartment and a
 * subagent). Built once per house, floor and radius (`nav-cache.ts`).
 */
export type NavGraph = {
  readonly radius: number
  readonly bounds: Rect
  readonly solids: readonly Rect[]
  /** Centre of the body inside `floor`: the body is inside `bounds`. */
  readonly floor: Rect
  /** `solids` grown by the radius (less `SLACK`), in the same order: the quick line test. */
  readonly blockers: readonly Rect[]
  readonly nodes: readonly Vec2[]
  readonly links: readonly (readonly Link[])[]
}

function grown(rect: Rect, margin: number): Rect {
  return {
    x: rect.x - margin,
    y: rect.y - margin,
    width: rect.width + margin * 2,
    height: rect.height + margin * 2,
  }
}

function corners(rect: Rect): readonly Vec2[] {
  return [
    { x: rect.x, y: rect.y },
    { x: rect.x + rect.width, y: rect.y },
    { x: rect.x, y: rect.y + rect.height },
    { x: rect.x + rect.width, y: rect.y + rect.height },
  ]
}

function contains(rect: Rect, point: Vec2): boolean {
  return (
    point.x >= rect.x && point.x <= rect.x + rect.width && point.y >= rect.y && point.y <= rect.y + rect.height
  )
}

/**
 * Whether a body walking straight from `from` to `to` passes clear of every solid (by its radius,
 * less `SLACK`). The grown rectangle is a quick first test; only a line through it gets the exact,
 * round-cornered distance, so a body standing near a corner is not taken for being inside it.
 */
export function seesClearly(graph: NavGraph, from: Vec2, to: Vec2): boolean {
  const reach = graph.radius - SLACK
  return graph.blockers.every(
    (blocker, index) =>
      !segmentCrossesRect(from, to, blocker) ||
      segmentRectDistance(from, to, graph.solids[index] ?? blocker) >= reach,
  )
}

/**
 * The walking graph for a body of `radius` among `solids` inside `bounds`. Corner points sit
 * `clearance` beyond the grown corners; points off the floor or inside another grown solid are
 * dropped. Deterministic: the points keep the order of `solids`.
 */
export function buildNavGraph(
  solids: readonly Rect[],
  bounds: Rect,
  radius: number,
  clearance: number,
): NavGraph {
  const blockers = solids.map((solid) => grown(solid, radius - SLACK))
  const floor = grown(bounds, -radius)
  const shape = { radius, bounds, solids, floor, blockers, nodes: [], links: [] }
  const nodes = solids
    .flatMap((solid) => corners(grown(solid, radius + clearance)))
    .filter((point) => contains(floor, point) && seesClearly(shape, point, point))
  const base = { ...shape, nodes }
  const links = nodes.map((point, index) =>
    nodes.flatMap((other, otherIndex) =>
      otherIndex !== index && seesClearly(base, point, other)
        ? [{ to: otherIndex, cost: distance(point, other) }]
        : [],
    ),
  )
  return { ...base, links }
}
