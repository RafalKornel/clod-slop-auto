import type { Rect } from '../math/rect'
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

/** The Maestro's own desk. It is solid. The office is upgraded here. */
export type MaestroDesk = {
  readonly bounds: Rect
}

/** The drum kit. It is solid. The whip is upgraded here. */
export type DrumKit = {
  readonly bounds: Rect
}

/** The data of an office. Build an `Office` from it with `new Office(data)`. */
export type OfficeData = {
  /** Starts at 1. Raised by the office upgrade. */
  readonly level: number
  /** Walkable floor. Everything outside is wall. */
  readonly bounds: Rect
  /** Where visitors appear. */
  readonly entrance: Vec2
  readonly desks: readonly Desk[]
  /** Empty desk spots of the current level. A locked one cannot be bought yet. */
  readonly deskSpots: readonly DeskSpot[]
  readonly tv: Tv
  readonly maestroDesk: MaestroDesk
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
  /** Walkable floor. Everything outside is wall. */
  readonly bounds: Rect
  /** Where visitors appear. */
  readonly entrance: Vec2
  readonly desks: readonly Desk[]
  /** Empty desk spots of the current level. A locked one cannot be bought yet. */
  readonly deskSpots: readonly DeskSpot[]
  readonly tv: Tv
  readonly maestroDesk: MaestroDesk
  readonly drumKit: DrumKit

  constructor(data: OfficeData) {
    this.level = data.level
    this.bounds = data.bounds
    this.entrance = data.entrance
    this.desks = data.desks
    this.deskSpots = data.deskSpots
    this.tv = data.tv
    this.maestroDesk = data.maestroDesk
    this.drumKit = data.drumKit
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

  /** Solid rectangles of the office: the Maestro's desk and the drum kit. Desks do not block. */
  solidRects(): readonly Rect[] {
    return [this.maestroDesk.bounds, this.drumKit.bounds]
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
   * This office moved to `level`: the room is `bounds`, visitors appear at
   * `entrance`, and `newDesks` and `newSpots` are added after the ones already there.
   * Existing desks, the TV, the Maestro's desk and the drum kit never move.
   */
  withLevel(
    level: number,
    bounds: Rect,
    entrance: Vec2,
    newDesks: readonly Desk[],
    newSpots: readonly DeskSpot[],
  ): Office {
    return this.with({
      level,
      bounds,
      entrance,
      desks: [...this.desks, ...newDesks],
      deskSpots: [...this.deskSpots, ...newSpots],
    })
  }

  private with(changes: Partial<OfficeData>): Office {
    return new Office({
      level: this.level,
      bounds: this.bounds,
      entrance: this.entrance,
      desks: this.desks,
      deskSpots: this.deskSpots,
      tv: this.tv,
      maestroDesk: this.maestroDesk,
      drumKit: this.drumKit,
      ...changes,
    })
  }
}
