import { describe, expect, it } from 'vitest'
import { Player, Troll, circleOverlapsRect, closestPointInRect, distance, nearestInteractable } from '../core'
import type { GameState, Rect, Vec2 } from '../core'
import { DEFAULT_GAME_TUNING, applyOfficeLevel, dmcaStandPoint, engageSpot, isNearTv } from '../game'
import { createOfficeState } from './office-layout'
import { OFFICE_LEVELS } from './office-levels'

const RADIUS = 10
const STEP = 5
const { range } = DEFAULT_GAME_TUNING.interaction
const whipRange = DEFAULT_GAME_TUNING.whip.range
const trollTuning = DEFAULT_GAME_TUNING.enemies.troll[1]

/** The state at `level`, its desks empty but the first. */
function stateAt(level: number): GameState {
  let state = createOfficeState()
  for (let next = 2; next <= level; next += 1) {
    const layout = OFFICE_LEVELS[next - 1]
    if (layout === undefined) throw new Error(`no level ${next}`)
    state = applyOfficeLevel(state, next, layout)
  }
  return state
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
 * Furniture the layout keeps walkable space around. Only the drum kit blocks
 * movement; counting desks and spots too keeps the layout open.
 */
function solids(state: GameState): readonly Rect[] {
  return [
    ...state.office.desks.map((desk) => desk.bounds),
    ...state.office.deskSpots.map((spot) => spot.bounds),
    state.office.drumKit.bounds,
  ]
}

/** Inside the floor, clear of the walls and railings, and clear of the furniture above. */
function circleFree(state: GameState, position: Vec2): boolean {
  if (!state.office.isClear(position, RADIUS)) return false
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

/** A seated Clod's body, 32x32 around its seat (`LOOK.clodSize` in rendering). */
function clodBody(seat: Vec2): Rect {
  return { x: seat.x - 16, y: seat.y - 16, width: 32, height: 32 }
}

function distanceToRect(point: Vec2, rect: Rect): number {
  return distance(point, closestPointInRect(rect, point))
}

describe('office levels data', () => {
  it('has six levels, each growing the room', () => {
    expect(OFFICE_LEVELS).toHaveLength(6)
    OFFICE_LEVELS.forEach((layout, index) => {
      const previous = OFFICE_LEVELS[index - 1]
      if (previous !== undefined) {
        expect(inside(previous.bounds, layout.bounds)).toBe(true)
        expect(layout.bounds.width * layout.bounds.height).toBeGreaterThan(
          previous.bounds.width * previous.bounds.height,
        )
      }
    })
  })

  it('adds one empty desk per upgrade, up to six, and no desk spots', () => {
    expect(OFFICE_LEVELS.map((layout) => layout.newDesks.length)).toEqual([0, 1, 1, 1, 1, 1])
    for (let level = 1; level <= OFFICE_LEVELS.length; level += 1) {
      const state = stateAt(level)
      expect(state.office.desks).toHaveLength(level)
      expect(state.office.deskSpots).toEqual([])
      expect(state.clods).toHaveLength(1)
    }
  })

  it('keeps every existing entity in place when a level is applied', () => {
    for (let level = 2; level <= OFFICE_LEVELS.length; level += 1) {
      const before = stateAt(level - 1)
      const after = stateAt(level)
      expect(after.office.desks.slice(0, before.office.desks.length)).toEqual(before.office.desks)
      expect(after.office.tv).toEqual(before.office.tv)
      expect(after.office.jayson).toEqual(before.office.jayson)
      expect(after.office.drumKit).toEqual(before.office.drumKit)
      expect(after.clods).toEqual(before.clods)
      expect(after.office.level).toBe(level)
    }
  })

  it('leaves more than a player-width gap between any two desks when fully built', () => {
    const desks = stateAt(OFFICE_LEVELS.length).office.desks
    const diameter = RADIUS * 2
    expect(desks).toHaveLength(6)
    for (const [index, desk] of desks.entries()) {
      for (const other of desks.slice(index + 1)) {
        const gapX = Math.max(other.bounds.x - (desk.bounds.x + desk.bounds.width), desk.bounds.x - (other.bounds.x + other.bounds.width))
        const gapY = Math.max(other.bounds.y - (desk.bounds.y + desk.bounds.height), desk.bounds.y - (other.bounds.y + other.bounds.height))
        expect(Math.max(gapX, gapY)).toBeGreaterThan(diameter)
      }
    }
  })

  it('puts each new desk in the room its level adds of the apartment', () => {
    const seats = OFFICE_LEVELS.flatMap((layout) => layout.newDesks.map((desk) => desk.seat))
    const previousBounds = OFFICE_LEVELS.slice(0, -1).map((layout) => layout.bounds)
    seats.forEach((seat, index) => {
      // Outside the office of the level before: the desk is in the newly added strip.
      const before = previousBounds[index]
      if (before === undefined) throw new Error(`no level ${index + 1}`)
      const insideBefore =
        seat.x < before.x + before.width && seat.y < before.y + before.height
      expect(insideBefore).toBe(false)
    })
  })

  for (let level = 1; level <= OFFICE_LEVELS.length; level += 1) {
    describe(`level ${level}`, () => {
      const state = stateAt(level)
      const { office } = state
      const places = [...office.desks, ...office.deskSpots]

      it('keeps everything inside the room and apart', () => {
        const rects = [
          ...places.map((p) => p.bounds),
          office.tv.bounds,
          office.jayson.bounds,
          office.drumKit.bounds,
        ]
        for (const [index, rect] of rects.entries()) {
          expect(inside(rect, office.bounds)).toBe(true)
          for (const other of rects.slice(index + 1)) expect(apart(rect, other)).toBe(true)
        }
        for (const place of places) {
          // The Clod sits centred just below its desk, inside the room and clear of everything else.
          expect(place.seat.x).toBe(place.bounds.x + place.bounds.width / 2)
          expect(place.seat.y).toBeGreaterThan(place.bounds.y + place.bounds.height)
          const clod = clodBody(place.seat)
          expect(inside(clod, office.bounds)).toBe(true)
          for (const other of rects.filter((rect) => rect !== place.bounds)) {
            expect(apart(clod, other)).toBe(true)
          }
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
        // Somewhere the player can stand, Jayson is the interactable that gets picked.
        expect(
          cells.some((cell) => {
            const there = state.withPlayer(new Player({ ...state.player, position: cell }))
            return nearestInteractable(there, range)?.kind === 'jayson'
          }),
        ).toBe(true)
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

      it('puts the spot a troll spams from inside the room, off the walls and the TV, and reachable', () => {
        const cells = reachable(state)
        for (const desk of office.desks) {
          // A troll coming from below a seat stands spamDistance below it, or turned round the
          // seat where a wall or railing is in the way (`engageSpot`).
          const below = new Troll({
            id: 'enemy-1',
            variant: 'eta-guy',
            level: 1,
            position: { x: desk.seat.x, y: desk.seat.y + 100 },
            radius: trollTuning.radius,
            health: 1,
            maxHealth: 1,
            secondsUntilAttack: 0,
            activity: { kind: 'roaming', heading: 0, secondsUntilTurn: 1 },
          })
          const target = engageSpot(below, desk.seat, trollTuning.spamDistance, office)
          expect(office.isClear(target, trollTuning.radius)).toBe(true)
          expect(circleOverlapsRect(target, trollTuning.radius, office.tv.bounds)).toBe(false)
          expect(cells.some((cell) => distance(cell, target) <= whipRange)).toBe(true)
        }
      })
    })
  }
})
