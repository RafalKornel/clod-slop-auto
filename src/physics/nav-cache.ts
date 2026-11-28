import type { HouseLayout, Office, Rect } from '../core'
import { buildNavGraph, type NavGraph } from './nav-graph'

/** What a path goes around: the walls (everyone), or the walls and the drum kit (the player). */
export type Blockers = 'walls' | 'walls-and-drum-kit'

/**
 * Built graphs per house, then per floor, radius, blockers and clearance. The walls follow from
 * the house and the floor, so a graph is built once per office level and body size and then
 * reused by every body and every step. Only a cache: the result is the same as building it again.
 */
const GRAPHS = new WeakMap<HouseLayout, Map<string, NavGraph>>()

function rectKey(rect: Rect): string {
  return `${rect.x},${rect.y},${rect.width},${rect.height}`
}

function keyOf(office: Office, radius: number, blockers: Blockers, clearance: number): string {
  const extra = blockers === 'walls' ? '' : rectKey(office.drumKit.bounds)
  return `${rectKey(office.bounds)}|${radius}|${clearance}|${extra}`
}

/** The walking graph for a body of `radius` in `office`, among `blockers`. */
export function navGraphFor(office: Office, radius: number, blockers: Blockers, clearance: number): NavGraph {
  const byHouse = GRAPHS.get(office.house) ?? new Map<string, NavGraph>()
  GRAPHS.set(office.house, byHouse)
  const key = keyOf(office, radius, blockers, clearance)
  const cached = byHouse.get(key)
  if (cached !== undefined) return cached
  const solids = blockers === 'walls' ? office.wallRects() : office.solidRects()
  const graph = buildNavGraph(solids, office.bounds, radius, clearance)
  byHouse.set(key, graph)
  return graph
}
