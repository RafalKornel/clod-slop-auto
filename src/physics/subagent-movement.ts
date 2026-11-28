import {
  add,
  clamp,
  distance,
  scale,
  subtract,
  type GameState,
  type RandomSource,
  type Subagent,
  type Vec2,
} from '../core'
import { clearReach } from './clear-reach'
import { moveCircle } from './collision'
import type { PhysicsTuning } from './tuning'
import { walkTowards } from './walk-towards'

/** Where a subagent wanders: its owner's seat, and whether the owner is at work. */
type Home = { readonly seat: Vec2; readonly working: boolean }

/** A subagent with its home, or `home: null` when it has none and must stay unchanged. */
type Member = { readonly subagent: Subagent; readonly home: Home | null }

function homeOf(subagent: Subagent, state: GameState): Home | null {
  const owner = state.clodById(subagent.ownerId)
  if (owner === null) return null
  const seat = state.office.seatOf(owner)
  return seat === null ? null : { seat, working: owner.isWorking }
}

/**
 * A new target at a random distance and angle from the seat, kept inside the office and on the
 * seat's side of the walls: when a wall is in the way, the target is the last point before it
 * on the line from the seat (`clearReach`), so it is always reachable and never inside a wall.
 */
function pickTarget(
  home: Vec2,
  state: GameState,
  random: RandomSource,
  tuning: PhysicsTuning,
): Vec2 {
  const angle = random() * 2 * Math.PI
  const span = tuning.subagentWanderMaxDistance - tuning.subagentWanderMinDistance
  const radius = tuning.subagentWanderMinDistance + random() * span
  const { bounds } = state.office
  const inset = tuning.subagentRadius
  const wanted = {
    x: clamp(
      home.x + radius * Math.cos(angle),
      bounds.x + inset,
      bounds.x + bounds.width - inset,
    ),
    y: clamp(
      home.y + radius * Math.sin(angle),
      bounds.y + inset,
      bounds.y + bounds.height - inset,
    ),
  }
  return clearReach(home, wanted, inset, state.office)
}

/**
 * Walks one subagent to its target along the path around the walls, at the hurry speed when its
 * owner is not working. Once it is within `arrivalDistance` of the target it picks a new one
 * first. Desks do not block it. It stays inside the office.
 */
function walk(
  subagent: Subagent,
  home: Home,
  state: GameState,
  stepSeconds: number,
  random: RandomSource,
  tuning: PhysicsTuning,
): Subagent {
  const target =
    distance(subagent.position, subagent.target) <= tuning.arrivalDistance
      ? pickTarget(home.seat, state, random, tuning)
      : subagent.target
  if (distance(subagent.position, target) <= 0) return subagent.movedTo(subagent.position, target)
  const speed = home.working ? tuning.subagentSpeed : tuning.subagentHurrySpeed
  const position = walkTowards(
    subagent.position,
    target,
    tuning.subagentRadius,
    speed * stepSeconds,
    state.office,
    tuning,
  )
  return subagent.movedTo(position, target)
}

/**
 * The push on `member` from every other mobile member closer than `subagentSeparation`.
 * Each takes half the overlap, and the total is capped at `subagentSpeed * stepSeconds`.
 * Members at exactly the same point split along x by index: the lower index goes left.
 */
function separationPush(
  member: Member,
  index: number,
  members: readonly Member[],
  stepSeconds: number,
  tuning: PhysicsTuning,
): Vec2 {
  if (member.home === null) return { x: 0, y: 0 }
  const total = members.reduce<Vec2>((push, other, otherIndex) => {
    if (otherIndex === index || other.home === null) return push
    const offset = subtract(member.subagent.position, other.subagent.position)
    const gap = Math.hypot(offset.x, offset.y)
    if (gap >= tuning.subagentSeparation) return push
    const direction =
      gap > 0 ? scale(offset, 1 / gap) : { x: index < otherIndex ? -1 : 1, y: 0 }
    return add(push, scale(direction, (tuning.subagentSeparation - gap) / 2))
  }, { x: 0, y: 0 })
  const maxPush = tuning.subagentSpeed * stepSeconds
  const size = Math.hypot(total.x, total.y)
  return size > maxPush ? scale(total, maxPush / size) : total
}

/**
 * Moves every subagent one step: walks each toward its target (picking a new one on
 * arrival), then pushes apart any pair closer than `subagentSeparation`. A subagent
 * whose owner or desk is gone is returned unchanged. Uses `input.random` only, and
 * only when it picks a new target (angle first, then radius).
 */
export function moveSubagents(
  state: GameState,
  stepSeconds: number,
  random: RandomSource,
  tuning: PhysicsTuning,
): readonly Subagent[] {
  const members: readonly Member[] = state.subagents.map((subagent) => ({
    subagent,
    home: homeOf(subagent, state),
  }))
  const walked: readonly Member[] = members.map((member) => {
    const { home, subagent } = member
    if (home === null) return member
    return { subagent: walk(subagent, home, state, stepSeconds, random, tuning), home }
  })
  return walked.map((member, index) => {
    if (member.home === null) return member.subagent
    const push = separationPush(member, index, walked, stepSeconds, tuning)
    const position = moveCircle(
      member.subagent.position,
      tuning.subagentRadius,
      push,
      state.office.bounds,
      state.office.wallRects(),
      tuning.maxSubstepRadiusFraction,
    )
    return member.subagent.movedTo(position, member.subagent.target)
  })
}
