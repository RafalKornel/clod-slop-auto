import type { HouseLayout } from '../house/house'
import { wallRects } from '../house/wall-rects'
import { pushCircleOut } from '../math/circle-push'
import { circleOverlapsRect, type Rect } from '../math/rect'
import { segmentCrossesRect } from '../math/segment-rect'
import { reachedMilestoneCount } from '../milestones'
import type { Vec2 } from '../math/vec2'
import type { Clod } from './clod'
import type { DeskId, DeskSpotId } from './ids'
import type { PortProgress } from './progress'

export type Desk = {
  readonly id: DeskId
  /** Area the desk covers. It does not block movement. */
  readonly bounds: Rect
  /** Where the Clod assigned to this desk sits. */
  readonly seat: Vec2
}

/** What keeps a desk spot locked. */
export type DeskSpotGate =
  | { readonly kind: 'none' }
  /** Locked until `number` milestones (1 to 20, counted across stages in order) are reached. */
  | { readonly kind: 'milestone'; readonly number: number }

/**
 * An empty place where a desk can be bought. Not solid. Buying it removes the
 * spot and adds a `Desk` with the same `bounds` and `seat`.
 */
export type DeskSpot = {
  readonly id: DeskSpotId
  readonly bounds: Rect
  readonly seat: Vec2
  readonly gate: DeskSpotGate
}

/** Whether the spot is unlocked at this progress. A locked spot cannot be used. */
export function isDeskSpotOpen(spot: DeskSpot, progress: PortProgress): boolean {
  switch (spot.gate.kind) {
    case 'none':
      return true
    case 'milestone':
      return reachedMilestoneCount(progress) >= spot.gate.number
  }
}

/** The TV that shows the port progress. Players view it from nearby. */
export type Tv = {
  readonly bounds: Rect
}

/**
 * Jayson, the tenant. He is not solid. The office is upgraded by talking to him.
 * `bounds` is the area his figure covers: where he is drawn and used.
 */
export type Jayson = {
  readonly bounds: Rect
}

/** The drum kit. It is not solid. The whip is upgraded here. */
export type DrumKit = {
  readonly bounds: Rect
}

/** A place where visitors appear: a group stands around `at`, side by side, inside `area`. */
export type Entrance = {
  readonly at: Vec2
  readonly area: Rect
}

/** The places visitors can come from; there is always at least one. */
export type Entrances = readonly [Entrance, ...Entrance[]]

/** How far a body may reach into a wall and still only touch it: rounding errors of a push. */
const TOUCH = 1e-6

/** Whether two rectangles share some inside area (touching edges do not count). */
function overlaps(a: Rect, b: Rect): boolean {
  return a.x < b.x + b.width && b.x < a.x + a.width && a.y < b.y + b.height && b.y < a.y + a.height
}

/** The data of an office. Build an `Office` from it with `new Office(data)`. */
export type OfficeData = {
  /** Starts at 1. Raised by the office upgrade. */
  readonly level: number
  /** The map's outer edge. Everything outside is wall. */
  readonly bounds: Rect
  /** The rooms the office has not reached yet. Each one blocks every character. */
  readonly lockedRooms: readonly Rect[]
  /** The walls, railings and openings of the whole house, the same at every level. */
  readonly house: HouseLayout
  /** Where DMCA agents and the tutorial's visitors appear. */
  readonly entrances: Entrances
  /** Where trolls appear. A spot may lie above the floor's top edge (see `isOverboard`). */
  readonly trollEntrances: Entrances
  readonly desks: readonly Desk[]
  /** Empty desk spots of the current level. A locked one cannot be bought yet. */
  readonly deskSpots: readonly DeskSpot[]
  readonly tv: Tv
  readonly jayson: Jayson
  readonly drumKit: DrumKit
}

/**
 * World units are logical pixels at 1x scale (a tile is 32).
 * The origin is top-left, x grows right and y grows down.
 * Immutable: every change returns a new `Office`.
 */
export class Office {
  /** Starts at 1. Raised by the office upgrade. */
  readonly level: number
  /** The map's outer edge. Everything outside is wall. */
  readonly bounds: Rect
  /** The rooms the office has not reached yet. Each one blocks every character. */
  readonly lockedRooms: readonly Rect[]
  /** The walls, railings and openings of the whole house (see `OfficeData.house`). */
  readonly house: HouseLayout
  /** Where DMCA agents and the tutorial's visitors appear. */
  readonly entrances: Entrances
  /** Where trolls appear (see `OfficeData.trollEntrances`). */
  readonly trollEntrances: Entrances
  readonly desks: readonly Desk[]
  /** Empty desk spots of the current level. A locked one cannot be bought yet. */
  readonly deskSpots: readonly DeskSpot[]
  readonly tv: Tv
  readonly jayson: Jayson
  readonly drumKit: DrumKit
  /** Derived from `house`, `bounds` and `lockedRooms`; private, so snapshots of the state leave it out. */
  readonly #walls: readonly Rect[]

  constructor(data: OfficeData) {
    this.level = data.level
    this.bounds = data.bounds
    this.lockedRooms = data.lockedRooms
    this.house = data.house
    this.entrances = data.entrances
    this.trollEntrances = data.trollEntrances
    this.desks = data.desks
    this.deskSpots = data.deskSpots
    this.tv = data.tv
    this.jayson = data.jayson
    this.drumKit = data.drumKit
    const structure = wallRects(data.house).filter((rect) => overlaps(rect, data.bounds))
    this.#walls = [...structure, ...data.lockedRooms]
  }

  /** The desk with this id, or null if there is none. */
  deskById(id: DeskId): Desk | null {
    return this.desks.find((desk) => desk.id === id) ?? null
  }

  /**
   * The empty desk spot with this id, or null if it is not there (already bought, or
   * never was).
   */
  spotById(id: DeskSpotId): DeskSpot | null {
    return this.deskSpots.find((spot) => spot.id === id) ?? null
  }

  /** The seat of the Clod's desk, or null if the desk is gone. */
  seatOf(clod: Clod): Vec2 | null {
    return this.deskById(clod.deskId)?.seat ?? null
  }

  /**
   * Where the Clod is in the office (its own position while fleeing or walking
   * back, otherwise its seat), or null if its desk is gone.
   */
  positionOf(clod: Clod): Vec2 | null {
    const seat = this.seatOf(clod)
    return seat === null ? null : clod.positionAt(seat)
  }

  /**
   * What blocks every character besides the bounds: the walls and railings, with their openings
   * cut out, and the locked rooms. Furniture, desks, Jayson and the drum kit never block.
   */
  wallRects(): readonly Rect[] {
    return this.#walls
  }

  /**
   * Whether a body of `radius` at `position` is fully inside the floor and overlaps no wall. Just
   * touching (to a rounding error, as a body pushed against a wall corner is) counts as clear.
   */
  isClear(position: Vec2, radius: number): boolean {
    const { bounds } = this
    const body = radius - TOUCH
    return (
      position.x >= bounds.x + body &&
      position.x <= bounds.x + bounds.width - body &&
      position.y >= bounds.y + body &&
      position.y <= bounds.y + bounds.height - body &&
      !this.#walls.some((wall) => circleOverlapsRect(position, body, wall))
    )
  }

  /** Whether a wall or railing stands between the two points (the straight line passes through one). */
  wallBetween(from: Vec2, to: Vec2): boolean {
    return this.#walls.some((wall) => segmentCrossesRect(from, to, wall))
  }

  /**
   * Whether a body of `radius` at `position` sticks out above the floor's top edge: a troll still
   * on the boat. It walks straight down onto the floor before anything else moves it.
   */
  isOverboard(position: Vec2, radius: number): boolean {
    return position.y < this.bounds.y + radius - TOUCH
  }

  /** The nearest place to `position` where a body of `radius` stands clear of walls, inside the floor. */
  clearSpotNear(position: Vec2, radius: number): Vec2 {
    return pushCircleOut(position, radius, this.#walls, this.bounds)
  }

  /**
   * This office with a desk built on `spot`: the spot is removed and a desk with
   * the same bounds and seat is added after the existing desks.
   */
  buildDeskOn(spot: DeskSpot, deskId: DeskId): Office {
    const desk: Desk = { id: deskId, bounds: spot.bounds, seat: spot.seat }
    return this.with({
      desks: [...this.desks, desk],
      deskSpots: this.deskSpots.filter((candidate) => candidate.id !== spot.id),
    })
  }

  /**
   * This office moved to `level`: the map is `bounds` with `lockedRooms` still closed, visitors
   * appear at `entrances` (trolls at `trollEntrances`), and `newDesks` and `newSpots` are added after the ones already there.
   * Existing desks, the TV, Jayson and the drum kit never move.
   */
  withLevel(
    level: number,
    area: Pick<OfficeData, 'bounds' | 'lockedRooms' | 'entrances' | 'trollEntrances'>,
    newDesks: readonly Desk[],
    newSpots: readonly DeskSpot[],
  ): Office {
    return this.with({
      level,
      bounds: area.bounds,
      lockedRooms: area.lockedRooms,
      entrances: area.entrances,
      trollEntrances: area.trollEntrances,
      desks: [...this.desks, ...newDesks],
      deskSpots: [...this.deskSpots, ...newSpots],
    })
  }

  private with(changes: Partial<OfficeData>): Office {
    return new Office({
      level: this.level,
      bounds: this.bounds,
      lockedRooms: this.lockedRooms,
      house: this.house,
      entrances: this.entrances,
      trollEntrances: this.trollEntrances,
      desks: this.desks,
      deskSpots: this.deskSpots,
      tv: this.tv,
      jayson: this.jayson,
      drumKit: this.drumKit,
      ...changes,
    })
  }
}
