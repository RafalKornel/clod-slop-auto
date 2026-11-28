import type { HouseLayout, Office, Rect } from '../core'
import { buildNavGraph, type NavGraph } from './nav-graph'

/**
 * Built graphs per house, then per floor, locked rooms, radius and clearance. The walls
 * follow from these, so a graph is built once per office level and body size and then
 * reused by every body and every step. Only a cache: the result is the same as building it again.
 */
const GRAPHS = new WeakMap<HouseLayout, Map<string, NavGraph>>()

function rectKey(rect: Rect): string {
  return `${rect.x},${rect.y},${rect.width},${rect.height}`
}

function keyOf(office: Office, radius: number, clearance: number): string {
  const locked = office.lockedRooms.map(rectKey).join(';')
  return `${rectKey(office.bounds)}|${locked}|${radius}|${clearance}`
}

/** The walking graph for a body of `radius` in `office`, among its walls. */
export function navGraphFor(office: Office, radius: number, clearance: number): NavGraph {
  const byHouse = GRAPHS.get(office.house) ?? new Map<string, NavGraph>()
  GRAPHS.set(office.house, byHouse)
  const key = keyOf(office, radius, clearance)
  const cached = byHouse.get(key)
  if (cached !== undefined) return cached
  const graph = buildNavGraph(office.wallRects(), office.bounds, radius, clearance)
  byHouse.set(key, graph)
  return graph
}
