import { describe, expect, it } from 'vitest'
import { EMPTY_HOUSE } from '../house/house'
import { Clod, type ClodActivity } from './clod'
import type { DeskId } from './ids'
import type { Desk, DeskSpot, OfficeData } from './office'
import { Office, isDeskSpotOpen } from './office'
import { PortProgress } from './progress'

const desk1: Desk = {
  id: 'desk-1',
  bounds: { x: 0, y: 0, width: 32, height: 32 },
  seat: { x: 16, y: 16 },
}
const desk2: Desk = {
  id: 'desk-2',
  bounds: { x: 100, y: 0, width: 32, height: 32 },
  seat: { x: 116, y: 16 },
}
const spot: DeskSpot = {
  id: 'spot-3',
  bounds: { x: 200, y: 0, width: 32, height: 32 },
  seat: { x: 216, y: 16 },
  gate: { kind: 'none' },
}

const data: OfficeData = {
  level: 1,
  bounds: { x: 0, y: -100, width: 600, height: 400 },
  lockedRooms: [],
  house: EMPTY_HOUSE,
  entrances: [{ at: { x: 300, y: 250 }, area: { x: 0, y: -100, width: 600, height: 400 } }],
  desks: [desk1, desk2],
  deskSpots: [spot],
  tv: { bounds: { x: 400, y: 0, width: 32, height: 32 } },
  jayson: { bounds: { x: 300, y: 0, width: 32, height: 32 } },
  drumKit: { bounds: { x: 500, y: 0, width: 48, height: 32 } },
}

function officeWith(overrides: Partial<OfficeData>): Office {
  return new Office({ ...data, ...overrides })
}

function clodAt(deskId: DeskId, activity: ClodActivity): Clod {
  return new Clod({
    id: 'clod-1',
    deskId,
    tier: 'free',
    motivation: 0.5,
    activity,
    frenzy: { kind: 'calm' },
  })
}

describe('Office', () => {
  it('keeps the data it is built from', () => {
    const office = new Office(data)
    expect(office).toMatchObject(data)
  })

  describe('deskById', () => {
    it('finds the desk with that id', () => {
      expect(new Office(data).deskById('desk-2')).toBe(desk2)
    })

    it('is null for an id that is not one of the desks', () => {
      expect(new Office(data).deskById('desk-9')).toBeNull()
    })
  })

  describe('spotById', () => {
    it('finds the empty spot with that id', () => {
      expect(new Office(data).spotById('spot-3')).toBe(spot)
    })

    it('is null for a spot that is not there', () => {
      expect(new Office(data).spotById('spot-9')).toBeNull()
    })
  })

  describe('seatOf', () => {
    it("is the seat of the Clod's desk", () => {
      expect(new Office(data).seatOf(clodAt('desk-2', { kind: 'working' }))).toEqual({
        x: 116,
        y: 16,
      })
    })

    it('is null when the desk is gone', () => {
      expect(new Office(data).seatOf(clodAt('desk-9', { kind: 'working' }))).toBeNull()
    })
  })

  describe('positionOf', () => {
    it('is the seat for a Clod at work', () => {
      const office = new Office(data)
      expect(office.positionOf(clodAt('desk-1', { kind: 'working' }))).toEqual({ x: 16, y: 16 })
    })

    it('is the Clod own position while it is fleeing or walking back', () => {
      const office = new Office(data)
      const roaming = clodAt('desk-1', {
        kind: 'fleeing',
        position: { x: 50, y: 60 },
        heading: 0,
        secondsUntilTurn: 1,
      })
      const returning = clodAt('desk-1', { kind: 'returning', position: { x: 70, y: 80 } })
      expect(office.positionOf(roaming)).toEqual({ x: 50, y: 60 })
      expect(office.positionOf(returning)).toEqual({ x: 70, y: 80 })
    })

    it('is null when the desk is gone', () => {
      expect(new Office(data).positionOf(clodAt('desk-9', { kind: 'working' }))).toBeNull()
    })
  })

  describe('walls', () => {
    // A wall at x 200 with a door at y 0..80, in the 600x400 office from y -100.
    const walled = officeWith({
      house: {
        walls: [{ axis: 'vertical', at: 200, from: -100, to: 300, thickness: 8 }],
        railings: [],
        openings: [{ axis: 'vertical', at: 200, from: 0, to: 80, look: { kind: 'stairs', down: 1 } }],
      },
    })

    it('blocks the player with the walls and the drum kit, everyone else with the walls', () => {
      expect(walled.wallRects()).toHaveLength(2)
      expect(walled.solidRects()).toEqual([...walled.wallRects(), data.drumKit.bounds])
    })

    it('leaves out walls outside the floor, so a smaller level has fewer', () => {
      const small = officeWith({ house: walled.house, bounds: { x: 0, y: -100, width: 150, height: 400 } })
      expect(small.wallRects()).toEqual([])
    })

    it('blocks every character from a locked room', () => {
      const room = { x: 400, y: -100, width: 200, height: 400 }
      const locked = officeWith({ lockedRooms: [room] })
      expect(locked.wallRects()).toEqual([room])
      expect(locked.isClear({ x: 450, y: 100 }, 10)).toBe(false)
      expect(locked.clearSpotNear({ x: 405, y: 100 }, 10)).toEqual({ x: 390, y: 100 })
    })

    it('knows where a body fits and whether a wall stands between two points', () => {
      expect(walled.isClear({ x: 200, y: 200 }, 10)).toBe(false)
      expect(walled.isClear({ x: 186, y: 200 }, 10)).toBe(false)
      expect(walled.isClear({ x: 5, y: 200 }, 10)).toBe(false)
      // Touching the face (to a rounding error) is clear.
      expect(walled.isClear({ x: 185 + 1e-9, y: 200 }, 10)).toBe(true)
      expect(walled.isClear({ x: 200, y: 40 }, 10)).toBe(true)
      expect(walled.wallBetween({ x: 100, y: 200 }, { x: 300, y: 200 })).toBe(true)
      expect(walled.wallBetween({ x: 100, y: 40 }, { x: 300, y: 40 })).toBe(false)
    })

    it('moves a spot inside a wall out to the nearest face', () => {
      expect(walled.clearSpotNear({ x: 198, y: 200 }, 10)).toEqual({ x: 185, y: 200 })
    })
  })

  describe('solidRects', () => {
    it('is the drum kit only', () => {
      expect(new Office(data).solidRects()).toEqual([{ x: 500, y: 0, width: 48, height: 32 }])
    })

    it('does not include desks, desk spots, the TV or Jayson', () => {
      const rects = new Office(data).solidRects()
      expect(rects).not.toContainEqual(desk1.bounds)
      expect(rects).not.toContainEqual(desk2.bounds)
      expect(rects).not.toContainEqual(spot.bounds)
      expect(rects).not.toContainEqual({ x: 400, y: 0, width: 32, height: 32 })
      expect(rects).not.toContainEqual(data.jayson.bounds)
    })
  })

  describe('buildDeskOn', () => {
    it('removes the spot and adds a desk with its bounds and seat at the end', () => {
      const office = new Office(data).buildDeskOn(spot, 'desk-3')
      expect(office.desks).toEqual([
        desk1,
        desk2,
        { id: 'desk-3', bounds: spot.bounds, seat: spot.seat },
      ])
      expect(office.deskSpots).toEqual([])
    })

    it('keeps the other spots and returns a new office, leaving this one unchanged', () => {
      const other: DeskSpot = { ...spot, id: 'spot-4' }
      const original = officeWith({ deskSpots: [spot, other] })
      const office = original.buildDeskOn(spot, 'desk-3')
      expect(office.deskSpots).toEqual([other])
      expect(original.desks).toEqual([desk1, desk2])
      expect(original.deskSpots).toEqual([spot, other])
    })
  })

  describe('withLevel', () => {
    it('sets the level, map, locked rooms and entrances and adds the new spots after the old ones', () => {
      const newSpot: DeskSpot = { ...spot, id: 'spot-7' }
      const bounds = { x: 0, y: -100, width: 800, height: 400 }
      const area = {
        bounds,
        lockedRooms: [{ x: 600, y: -100, width: 200, height: 400 }],
        entrances: [{ at: { x: 400, y: 290 }, area: bounds }],
      } as const
      const office = new Office(data).withLevel(2, area, [], [newSpot])
      expect(office.level).toBe(2)
      expect(office).toMatchObject(area)
      expect(office.deskSpots).toEqual([spot, newSpot])
    })

    it('adds the new desks after the old ones', () => {
      const newDesk: Desk = { ...desk1, id: 'desk-7' }
      const office = new Office(data).withLevel(2, data, [newDesk], [])
      expect(office.desks).toEqual([desk1, desk2, newDesk])
    })

    it('keeps desks, the TV, Jayson and the drum kit', () => {
      const office = new Office(data).withLevel(2, data, [], [])
      expect(office.desks).toEqual(data.desks)
      expect(office.tv).toEqual(data.tv)
      expect(office.jayson).toEqual(data.jayson)
      expect(office.drumKit).toEqual(data.drumKit)
    })
  })
})

describe('isDeskSpotOpen', () => {
  // Four milestones from the first stage and one from the second: five reached.
  const progress = new PortProgress({
    stage: 'it-runs',
    completion: 0.25,
    completedStages: ['it-boots'],
  })
  const gatedAt = (number: number): DeskSpot => ({ ...spot, gate: { kind: 'milestone', number } })

  it('is true for a spot with no gate', () => {
    const start = new PortProgress({ stage: 'it-boots', completion: 0, completedStages: [] })
    expect(isDeskSpotOpen(spot, start)).toBe(true)
  })

  it('is true once the gating milestone is reached', () => {
    expect(isDeskSpotOpen(gatedAt(4), progress)).toBe(true)
    expect(isDeskSpotOpen(gatedAt(5), progress)).toBe(true)
  })

  it('is false before the gating milestone is reached', () => {
    expect(isDeskSpotOpen(gatedAt(6), progress)).toBe(false)
  })
})
