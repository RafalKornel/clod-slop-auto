import { distance, normalize, subtract } from '../../core'
import type { GameState, Rect, Vec2 } from '../../core'

/** Extra room kept around a solid when walking past its corner. */
const CORNER_CLEARANCE = 4

function grown(rect: Rect, margin: number): Rect {
  return {
    x: rect.x - margin,
    y: rect.y - margin,
    width: rect.width + margin * 2,
    height: rect.height + margin * 2,
  }
}

/** Whether the segment from `from` to `to` passes through the inside of `rect`. */
export function crossesRect(from: Vec2, to: Vec2, rect: Rect): boolean {
  let enter = 0
  let leave = 1
  const axes = [
    [from.x, to.x - from.x, rect.x, rect.x + rect.width],
    [from.y, to.y - from.y, rect.y, rect.y + rect.height],
  ] as const
  for (const [start, delta, low, high] of axes) {
    if (delta === 0) {
      if (start <= low || start >= high) return false
      continue
    }
    const a = (low - start) / delta
    const b = (high - start) / delta
    enter = Math.max(enter, Math.min(a, b))
    leave = Math.min(leave, Math.max(a, b))
  }
  return enter < leave
}

function corners(rect: Rect): readonly Vec2[] {
  return [
    { x: rect.x, y: rect.y },
    { x: rect.x + rect.width, y: rect.y },
    { x: rect.x, y: rect.y + rect.height },
    { x: rect.x + rect.width, y: rect.y + rect.height },
  ]
}

function isInside(point: Vec2, rect: Rect): boolean {
  return (
    point.x >= rect.x && point.x <= rect.x + rect.width && point.y >= rect.y && point.y <= rect.y + rect.height
  )
}

/**
 * The first point to walk towards on the shortest path from `from` to `to` around `solids`:
 * a visibility graph over the solids' corners. Falls back to `to` if no path is found.
 */
function firstWaypoint(from: Vec2, to: Vec2, solids: readonly Rect[], radius: number, bounds: Rect): Vec2 {
  const blockers = solids.map((solid) => grown(solid, radius - 0.5))
  const floor = grown(bounds, -radius)
  const clear = (a: Vec2, b: Vec2): boolean => !blockers.some((rect) => crossesRect(a, b, rect))
  if (clear(from, to)) return to
  const nodes = solids
    .flatMap((solid) => corners(grown(solid, radius + CORNER_CLEARANCE)))
    .filter((corner) => isInside(corner, floor))

  // Dijkstra backwards from the goal, remembering the best corner the walker can head for.
  const open = nodes.map((point) => ({ point, cost: clear(point, to) ? distance(point, to) : Infinity }))
  let best: Vec2 = to
  let bestCost = Infinity
  while (open.length > 0) {
    open.sort((a, b) => a.cost - b.cost)
    const node = open.shift()
    if (node === undefined || node.cost === Infinity) break
    const total = node.cost + distance(from, node.point)
    // A corner the walker is already standing on is not a step forward.
    if (distance(from, node.point) > 1 && total < bestCost && clear(from, node.point)) {
      best = node.point
      bestCost = total
    }
    for (const other of open) {
      const through = node.cost + distance(node.point, other.point)
      if (through < other.cost && clear(node.point, other.point)) other.cost = through
    }
  }
  return best
}

/** The move direction (length 1, or 0 when there) that walks the player towards `goal`. */
export function directionTo(state: GameState, goal: Vec2): Vec2 {
  const { player, office } = state
  const waypoint = firstWaypoint(player.position, goal, office.solidRects(), player.radius, office.bounds)
  return normalize(subtract(waypoint, player.position))
}
