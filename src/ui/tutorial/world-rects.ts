import type { ClodId, DeskId, GameState, Rect, TutorialSubject, Vec2 } from '../../core'
import type { WorldTarget } from './tutorial-targets'

/** Half the side of the square lit around a figure, in world units. */
const FIGURE_HALF = 22
const SUBAGENT_HALF = 14
/** An enemy's figure and health bar reach past its body radius. */
const ENEMY_HALF_PER_RADIUS = 2.4
/** Room lit around a fixed thing's bounds. */
const BOUNDS_PADDING = 10
const NUMBER_HALF = 24
/** How far above its spot a number floats. */
const NUMBER_RISE = 24

/** Where a number that appeared at `spot` floats. */
export function numberAnchor(spot: Vec2): Vec2 {
  return { x: spot.x, y: spot.y - NUMBER_RISE }
}

function around(center: Vec2, half: number): Rect {
  return { x: center.x - half, y: center.y - half, width: half * 2, height: half * 2 }
}

function padded(rect: Rect, by: number): Rect {
  return { x: rect.x - by, y: rect.y - by, width: rect.width + by * 2, height: rect.height + by * 2 }
}

function deskRects(state: GameState, deskId: DeskId): readonly Rect[] {
  const desk = state.office.deskById(deskId)
  return desk === null ? [] : [padded(desk.bounds, BOUNDS_PADDING)]
}

/** The Clod where it is, and its desk too while it sits at it. */
function clodRects(state: GameState, clodId: ClodId): readonly Rect[] {
  const clod = state.clodById(clodId)
  if (clod === null) return []
  const position = state.office.positionOf(clod)
  const figure = position === null ? [] : [around(position, FIGURE_HALF)]
  const { kind } = clod.activity
  const seated = kind === 'working' || kind === 'rate-limited'
  return seated ? [...figure, ...deskRects(state, clod.deskId)] : figure
}

function subjectRects(state: GameState, subject: TutorialSubject): readonly Rect[] {
  switch (subject.kind) {
    case 'none':
      return []
    case 'clod':
      return clodRects(state, subject.clodId)
    case 'desk':
      return deskRects(state, subject.deskId)
    case 'enemy': {
      const enemy = state.enemyById(subject.enemyId)
      return enemy === null ? [] : [around(enemy.position, enemy.radius * ENEMY_HALF_PER_RADIUS)]
    }
    case 'subagent':
      return state.subagents
        .filter((subagent) => subagent.id === subject.subagentId)
        .map((subagent) => around(subagent.position, SUBAGENT_HALF))
    case 'number':
      return [around(numberAnchor(subject.at), NUMBER_HALF)]
  }
}

/** Where `target` is in the world: empty when it is not there. */
export function worldRects(
  state: GameState,
  target: WorldTarget,
  subject: TutorialSubject,
): readonly Rect[] {
  switch (target) {
    case 'subject':
      return subjectRects(state, subject)
    case 'tv':
      return [padded(state.office.tv.bounds, BOUNDS_PADDING)]
    case 'jayson':
      return [padded(state.office.jayson.bounds, BOUNDS_PADDING)]
    case 'drum-kit':
      return [padded(state.office.drumKit.bounds, BOUNDS_PADDING)]
    case 'empty-desk': {
      const taken = new Set(state.clods.map((clod) => clod.deskId))
      const desk = state.office.desks.find((candidate) => !taken.has(candidate.id))
      return desk === undefined ? [] : deskRects(state, desk.id)
    }
  }
}

export function playerRect(state: GameState): Rect {
  return around(state.player.position, FIGURE_HALF)
}
