import { describe, expect, it } from 'vitest'
import { circleOverlapsRect, closestPointInRect, distance } from '../core'
import { Office } from '../core'
import type { DeskId, GameState, Rect, Vec2 } from '../core'
import { DEFAULT_GAME_TUNING, applyOfficeLevel, dmcaStandPoint, isNearTv } from '../game'
import { withoutTickEvents } from '../game/testing'
import { createOfficeState } from './office-layout'
import { OFFICE_LEVELS } from './office-levels'
import { createOfficeScene } from './office-scene'

const RADIUS = 10
const STEP = 5
const { range } = DEFAULT_GAME_TUNING.interaction
const whipRange = DEFAULT_GAME_TUNING.whip.range
const trollTuning = DEFAULT_GAME_TUNING.enemies.troll[1]

function deskId(number: number): DeskId {
  return `desk-${number}`
}

/** The state at `level`, optionally with every spot turned into a desk. */
function stateAt(level: number, allBought: boolean): GameState {
  let state = createOfficeState()
  for (let next = 2; next <= level; next += 1) {
    const layout = OFFICE_LEVELS[next - 1]
    if (layout === undefined) throw new Error(`no level ${next}`)
    state = applyOfficeLevel(state, next, layout)
  }
  if (!allBought) return state
  const bought = state.office.deskSpots.map((spot) => ({
    id: deskId(Number(spot.id.replace('spot-', ''))),
    bounds: spot.bounds,
    seat: spot.seat,
  }))
  return state.withOffice(
    new Office({ ...state.office, desks: [...state.office.desks, ...bought], deskSpots: [] }),
  )
}

function inside(rect: Rect, outer: Rect): boolean {
  return (
    rect.x >= outer.x &&
    rect.y >= outer.y &&
    rect.x + rect.width <= outer.x + outer.width &&
    rect.y + rect.height <= outer.y + outer.height
  )
}

function apart(a: Rect, b: Rect): boolean {
  return (
    a.x + a.width <= b.x || b.x + b.width <= a.x || a.y + a.height <= b.y || b.y + b.height <= a.y
  )
}

/**
 * Furniture the layout keeps walkable space around. Only the Maestro desk and the
 * drum kit block movement; counting desks and spots too keeps the layout open.
 */
function solids(state: GameState): readonly Rect[] {
  return [
    ...state.office.desks.map((desk) => desk.bounds),
    ...state.office.deskSpots.map((spot) => spot.bounds),
    state.office.maestroDesk.bounds,
    state.office.drumKit.bounds,
  ]
}

function circleFree(state: GameState, position: Vec2): boolean {
  const { bounds } = state.office
  if (
    position.x < bounds.x + RADIUS ||
    position.x > bounds.x + bounds.width - RADIUS ||
    position.y < bounds.y + RADIUS ||
    position.y > bounds.y + bounds.height - RADIUS
  ) {
    return false
  }
  return !solids(state).some((rect) => circleOverlapsRect(position, RADIUS, rect))
}

/** Grid positions the player can reach from the entrance. */
function reachable(state: GameState): readonly Vec2[] {
  const { bounds, entrance } = state.office
  const columns = Math.floor((bounds.width - 2 * RADIUS) / STEP) + 1
  const rows = Math.floor((bounds.height - 2 * RADIUS) / STEP) + 1
  const at = (column: number, row: number): Vec2 => ({
    x: bounds.x + RADIUS + column * STEP,
    y: bounds.y + RADIUS + row * STEP,
  })
  const seen = new Set<number>()
  const queue: [number, number][] = []
  for (let row = 0; row < rows; row += 1) {
    for (let column = 0; column < columns; column += 1) {
      if (distance(at(column, row), entrance) <= STEP && circleFree(state, at(column, row))) {
        seen.add(row * columns + column)
        queue.push([column, row])
      }
    }
  }
  const found: Vec2[] = []
  for (let head = 0; head < queue.length; head += 1) {
    const cell = queue[head]
    if (cell === undefined) continue
    const [column, row] = cell
    found.push(at(column, row))
    for (const [dc, dr] of [[1, 0], [-1, 0], [0, 1], [0, -1]] as const) {
      const nc = column + dc
      const nr = row + dr
      if (nc < 0 || nr < 0 || nc >= columns || nr >= rows) continue
      const key = nr * columns + nc
      if (seen.has(key) || !circleFree(state, at(nc, nr))) continue
      seen.add(key)
      queue.push([nc, nr])
    }
  }
  return found
}

function distanceToRect(point: Vec2, rect: Rect): number {
  return distance(point, closestPointInRect(rect, point))
}

/** Consecutive pairs of `items` once sorted by `sortBy`. */
function adjacentPairs<T>(items: readonly T[], sortBy: (item: T) => number): [T, T][] {
  const sorted = [...items].sort((a, b) => sortBy(a) - sortBy(b))
  const pairs: [T, T][] = []
  for (let index = 1; index < sorted.length; index += 1) {
    const prev = sorted[index - 1]
    const next = sorted[index]
    if (prev !== undefined && next !== undefined) pairs.push([prev, next])
  }
  return pairs
}

describe('office levels data', () => {
  it('has five levels, each growing the room and adding spots', () => {
    expect(OFFICE_LEVELS).toHaveLength(5)
    OFFICE_LEVELS.forEach((layout, index) => {
      expect(layout.newSpots.length).toBeGreaterThan(0)
      const previous = OFFICE_LEVELS[index - 1]
      if (previous !== undefined) {
        expect(inside(previous.bounds, layout.bounds)).toBe(true)
        expect(layout.bounds.width * layout.bounds.height).toBeGreaterThan(
          previous.bounds.width * previous.bounds.height,
        )
      }
    })
  })

  it('has four spots per level, gated on milestones 1 to 20 in layout order', () => {
    expect(OFFICE_LEVELS.map((layout) => layout.newSpots.length)).toEqual([4, 4, 4, 4, 4])
    const gates = OFFICE_LEVELS.flatMap((layout) => layout.newSpots.map((place) => place.gate))
    expect(gates).toEqual(
      Array.from({ length: 20 }, (_, index) => ({ kind: 'milestone', number: index + 1 })),
    )
    expect(stateAt(OFFICE_LEVELS.length, false).office.deskSpots.map((spot) => spot.gate)).toEqual(
      gates,
    )
  })

  it('rejects buying a spot whose milestone is not reached', () => {
    const state = stateAt(2, false)
    const spot = state.office.deskSpots[0]
    if (spot === undefined) throw new Error('no spot')
    const buy = { kind: 'buy-desk', spotId: spot.id } as const
    const result = createOfficeScene().step(state, {
      actions: [buy],
      stepSeconds: 1 / 60,
      random: () => 0.5,
    })
    expect(withoutTickEvents(result.events)).toEqual([
      { kind: 'purchase-rejected', reason: 'desk-spot-locked' },
    ])
    expect(result.state.office.desks).toEqual(state.office.desks)
  })

  it('keeps every existing entity in place when a level is applied', () => {
    for (let level = 2; level <= OFFICE_LEVELS.length; level += 1) {
      const before = stateAt(level - 1, false)
      const after = stateAt(level, false)
      expect(after.office.desks).toEqual(before.office.desks)
      expect(after.office.deskSpots.slice(0, before.office.deskSpots.length)).toEqual(
        before.office.deskSpots,
      )
      expect(after.office.tv).toEqual(before.office.tv)
      expect(after.office.maestroDesk).toEqual(before.office.maestroDesk)
      expect(after.office.drumKit).toEqual(before.office.drumKit)
      expect(after.clods).toEqual(before.clods)
      expect(after.office.level).toBe(level)
    }
  })

  it('leaves a player-width gap between neighbouring desks when fully built', () => {
    const desks = stateAt(OFFICE_LEVELS.length, true).office.desks
    const diameter = RADIUS * 2
    const maxSeatSpacing = 80
    let rowPairs = 0
    let columnPairs = 0

    for (const row of new Set(desks.map((desk) => desk.bounds.y))) {
      const sameRow = desks.filter((desk) => desk.bounds.y === row)
      for (const [left, right] of adjacentPairs(sameRow, (desk) => desk.bounds.x)) {
        rowPairs += 1
        expect(right.bounds.x - (left.bounds.x + left.bounds.width)).toBeGreaterThanOrEqual(diameter)
        expect(right.seat.x - left.seat.x).toBeLessThanOrEqual(maxSeatSpacing)
      }
    }
    for (const column of new Set(desks.map((desk) => desk.seat.x))) {
      const sameColumn = desks.filter((desk) => desk.seat.x === column)
      for (const [upper, lower] of adjacentPairs(sameColumn, (desk) => desk.bounds.y)) {
        columnPairs += 1
        expect(lower.bounds.y - (upper.bounds.y + upper.bounds.height)).toBeGreaterThanOrEqual(
          diameter,
        )
      }
    }
    expect(rowPairs).toBeGreaterThan(0)
    expect(columnPairs).toBeGreaterThan(0)
  })

  for (let level = 1; level <= 5; level += 1) {
    for (const allBought of [false, true]) {
      describe(`level ${level}${allBought ? ' with every spot bought' : ''}`, () => {
        const state = stateAt(level, allBought)
        const { office } = state
        const places = [...office.desks, ...office.deskSpots]

        it('keeps everything inside the room and apart', () => {
          const rects = [
            ...places.map((p) => p.bounds),
            office.tv.bounds,
            office.maestroDesk.bounds,
            office.drumKit.bounds,
          ]
          for (const [index, rect] of rects.entries()) {
            expect(inside(rect, office.bounds)).toBe(true)
            for (const other of rects.slice(index + 1)) expect(apart(rect, other)).toBe(true)
          }
          for (const place of places) {
            expect(distanceToRect(place.seat, place.bounds)).toBe(0)
          }
        })

        it('has unique ids and a fresh entity counter', () => {
          const ids = [...places.map((p) => p.id), ...state.clods.map((c) => c.id)]
          expect(new Set(ids).size).toBe(ids.length)
          const numbers = ids.map((id) => Number(id.replace(/^\D+/, '')))
          expect(state.nextEntityNumber).toBeGreaterThan(Math.max(...numbers))
        })

        it('has a free entrance on the room', () => {
          expect(circleFree(state, office.entrance)).toBe(true)
          expect(circleOverlapsRect(office.entrance, RADIUS, office.tv.bounds)).toBe(false)
          expect(circleOverlapsRect(office.entrance, RADIUS, office.drumKit.bounds)).toBe(false)
        })

        it('lets the player reach every desk and spot to interact and to whip', () => {
          const cells = reachable(state)
          expect(cells.length).toBeGreaterThan(0)
          for (const place of places) {
            expect(cells.some((cell) => distanceToRect(cell, place.bounds) <= range)).toBe(true)
            expect(cells.some((cell) => distance(cell, place.seat) <= whipRange)).toBe(true)
          }
          expect(cells.some((cell) => distanceToRect(cell, office.maestroDesk.bounds) <= range)).toBe(
            true,
          )
          expect(cells.some((cell) => distanceToRect(cell, office.tv.bounds) <= range)).toBe(true)
          expect(cells.some((cell) => distanceToRect(cell, office.drumKit.bounds) <= range)).toBe(true)
        })

        it('puts both DMCA stand points inside the room, near the TV and off it', () => {
          const { tvGap, nearRadius } = DEFAULT_GAME_TUNING.dmca
          const left = { x: office.bounds.x, y: office.entrance.y }
          const right = { x: office.bounds.x + office.bounds.width, y: office.entrance.y }
          for (const agentLevel of [1, 2, 3, 4] as const) {
            const { radius } = DEFAULT_GAME_TUNING.enemies.dmcaAgent[agentLevel]
            for (const from of [left, right, office.entrance]) {
              const spot = dmcaStandPoint(from, radius, office.tv.bounds, tvGap, office.bounds)
              const body = { x: spot.x - radius, y: spot.y - radius, width: 2 * radius, height: 2 * radius }
              expect(inside(body, office.bounds)).toBe(true)
              expect(isNearTv(spot, office.tv.bounds, nearRadius)).toBe(true)
              expect(circleOverlapsRect(spot, radius, office.tv.bounds)).toBe(false)
              expect(reachable(state).some((cell) => distance(cell, spot) <= whipRange)).toBe(true)
            }
          }
        })

        it('puts the spot a troll spams from inside the room, off the TV, and reachable', () => {
          const cells = reachable(state)
          for (const desk of office.desks) {
            // Trolls stand spamDistance below a seat when they come from below it.
            const target = { x: desk.seat.x, y: desk.seat.y + trollTuning.spamDistance }
            expect(inside({ x: target.x - 10, y: target.y - 10, width: 20, height: 20 }, office.bounds)).toBe(true)
            expect(circleOverlapsRect(target, trollTuning.radius, office.tv.bounds)).toBe(false)
            expect(cells.some((cell) => distance(cell, target) <= whipRange)).toBe(true)
          }
        })
      })
    }
  }
})
