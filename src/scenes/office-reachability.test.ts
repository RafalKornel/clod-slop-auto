import { describe, expect, it } from 'vitest'
import { Troll } from '../core'
import type { GameState, Office, Rect, Vec2 } from '../core'
import { DEFAULT_GAME_TUNING, applyOfficeLevel, dmcaStandPoint, engageSpot, groupPosition } from '../game'
import { DEFAULT_PHYSICS_TUNING, findRoute } from '../physics'
import type { Blockers } from '../physics'
import { createOfficeState } from './office-layout'
import { OFFICE_LEVELS } from './office-levels'

const tuning = DEFAULT_GAME_TUNING
const { clodRadius, subagentRadius, pathCornerClearance } = DEFAULT_PHYSICS_TUNING
const TROLL_LEVELS = [1, 2, 3, 4] as const
const DMCA_LEVELS = [1, 2, 3, 4] as const
/** Directions a troll may come at a Clod from: every 45 degrees. */
const APPROACHES = Array.from({ length: 8 }, (_, index) => (index * Math.PI) / 4)

function stateAt(level: number): GameState {
  let state = createOfficeState()
  for (let next = 2; next <= level; next += 1) {
    const layout = OFFICE_LEVELS[next - 1]
    if (layout === undefined) throw new Error(`no level ${next}`)
    state = applyOfficeLevel(state, next, layout)
  }
  return state
}

function troll(position: Vec2, radius: number): Troll {
  return new Troll({
    id: 'enemy-1',
    variant: 'eta-guy',
    level: 1,
    position,
    radius,
    health: 1,
    maxHealth: 1,
    secondsUntilAttack: 0,
    push: { kind: 'none' },
    activity: { kind: 'roaming', heading: 0, secondsUntilTurn: 1 },
  })
}

/** Every pair of `points` that a body of `radius` cannot walk between, as a readable list. */
function unreachable(
  office: Office,
  points: readonly Vec2[],
  radius: number,
  blockers: Blockers = 'walls',
): readonly string[] {
  return points.flatMap((from, index) =>
    points.slice(index + 1).flatMap((to) =>
      findRoute(office, from, to, radius, blockers, pathCornerClearance) === null
        ? [`r${radius} ${JSON.stringify(from)} -> ${JSON.stringify(to)}`]
        : [],
    ),
  )
}

function blocked(office: Office, points: readonly Vec2[], radius: number): readonly Vec2[] {
  return points.filter((point) => !office.isClear(point, radius))
}

/** Where the player stands to use something: just below it (the headless walker's spot). */
function standBelow(bounds: Rect, office: Office): Vec2 {
  return { x: bounds.x + bounds.width / 2, y: Math.min(bounds.y + bounds.height + 18, office.bounds.height - 10) }
}

for (let level = 1; level <= OFFICE_LEVELS.length; level += 1) {
  describe(`office level ${level} walls`, () => {
    const state = stateAt(level)
    const { office } = state
    const seats = office.desks.map((desk) => desk.seat)
    const spawn = tuning.troll.byOfficeLevel[level - 1]
    if (spawn === undefined) throw new Error(`no spawn rule for level ${level}`)

    const entrances = office.entrances.map((entrance) => entrance.at)

    /** Every place a troll of `radius` appears at, in any group up to the level's limit. */
    function trollSpawns(radius: number): readonly Vec2[] {
      return office.entrances.flatMap(({ at, area }) =>
        Array.from({ length: spawn?.maxSimultaneous ?? 1 }, (_, size) =>
          Array.from({ length: size + 1 }, (__, index) => {
            // The spacing the spawner uses: closer together where the area is narrow.
            const spacing = Math.min(tuning.troll.groupSpacing, (area.width - radius * 2) / Math.max(1, size))
            return office.clearSpotNear(groupPosition(at, index, size + 1, spacing, radius, area), radius)
          }),
        ).flat(),
      )
    }

    it('lets every troll reach every Clod it may spam, from every spawn and spot', () => {
      for (const trollLevel of TROLL_LEVELS) {
        const { radius, spamDistance } = tuning.enemies.troll[trollLevel]
        const spawns = trollSpawns(radius)
        const spots = seats.flatMap((seat) =>
          APPROACHES.map((angle) => {
            const from = { x: seat.x + 200 * Math.cos(angle), y: seat.y + 200 * Math.sin(angle) }
            return engageSpot(troll(from, radius), seat, spamDistance, office)
          }),
        )
        expect(blocked(office, [...spawns, ...spots], radius)).toEqual([])
        for (const [index, spot] of spots.entries()) {
          const seat = seats[Math.floor(index / APPROACHES.length)]
          expect(seat !== undefined && office.wallBetween(seat, spot)).toBe(false)
        }
        expect(unreachable(office, [...spawns, ...spots], radius)).toEqual([])
      }
    })

    it('lets every DMCA agent walk from its spawn to its spot beside the TV', () => {
      const { tvGap } = tuning.dmca
      for (const agentLevel of DMCA_LEVELS) {
        const { radius } = tuning.enemies.dmcaAgent[agentLevel]
        for (const { at, area } of office.entrances) {
          const from = office.clearSpotNear(groupPosition(at, 0, 1, 0, radius, area), radius)
          const stand = dmcaStandPoint(from, radius, office.tv.bounds, tvGap, office.bounds)
          expect(blocked(office, [from, stand], radius)).toEqual([])
          expect(unreachable(office, [from, stand], radius)).toEqual([])
        }
      }
    })

    it('lets Clods and subagents walk between every seat and the entrances', () => {
      for (const radius of [clodRadius, subagentRadius]) {
        expect(blocked(office, [...seats, ...entrances], radius)).toEqual([])
        expect(unreachable(office, [...seats, ...entrances], radius)).toEqual([])
      }
    })

    it('lets the player walk to every desk, Jayson, the TV and the drum kit', () => {
      const { radius } = state.player
      const goals = [
        state.player.position,
        ...entrances,
        ...office.desks.map((desk) => standBelow(desk.bounds, office)),
        standBelow(office.jayson.bounds, office),
        standBelow(office.tv.bounds, office),
        standBelow(office.drumKit.bounds, office),
      ]
      expect(blocked(office, goals, radius)).toEqual([])
      expect(unreachable(office, goals, radius, 'walls-and-drum-kit')).toEqual([])
    })
  })
}
