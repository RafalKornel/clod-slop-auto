import { distance } from '../core'
import type {
  Direction,
  GameAction,
  GameEvent,
  GameState,
  StepResult,
  Vec2,
  WhipAim,
} from '../core'
import { circleInSector } from './arc'
import type { Sector } from './arc'
import { hitClod } from './clod-hit'
import type { Rule } from './step-result'
import { unchanged } from './step-result'
import { damageTroll } from './trolls'
import type { GameTuning } from './tuning'

const FACING_ANGLES: Readonly<Record<Direction, number>> = {
  right: 0,
  down: Math.PI / 2,
  left: Math.PI,
  up: -Math.PI / 2,
}

type WhipAction = Extract<GameAction, { readonly kind: 'whip' }>

/** The swing direction: the facing, or towards the point (the facing if it is on the player). */
export function aimAngle(state: GameState, aim: WhipAim): number {
  const origin = state.player.position
  const fallback = FACING_ANGLES[state.player.facing]
  if (aim.kind === 'facing') return fallback
  const toTarget: Vec2 = {
    x: aim.target.x - origin.x,
    y: aim.target.y - origin.y,
  }
  if (distance(aim.target, origin) === 0) return fallback
  return Math.atan2(toTarget.y, toTarget.x)
}

/** Hits every Clod and troll in the sector: Clods first, then trolls, in state order. */
function sweep(
  state: GameState,
  sector: Sector,
  tuning: GameTuning,
): StepResult {
  let current = state
  const events: GameEvent[] = []
  let tokens = 0
  const clods = state.clods.map((clod) => {
    const desk = state.office.desks.find((d) => d.id === clod.deskId)
    if (desk === undefined) return clod
    if (!circleInSector(sector, desk.seat, tuning.whip.clodHitRadius)) return clod
    const hit = hitClod(clod, tuning.whip, tuning.tiers[clod.tier])
    events.push(...hit.events)
    tokens += hit.tokens
    return hit.clod
  })
  current = { ...current, clods, tokens: current.tokens + tokens }
  for (const troll of state.trolls) {
    if (!circleInSector(sector, troll.position, troll.radius)) continue
    const damaged = damageTroll(current, troll.id, tuning.whip.trollDamage)
    current = damaged.state
    events.push(...damaged.events)
  }
  return { state: current, events }
}

function crack(
  state: GameState,
  action: WhipAction,
  fullTuning: GameTuning,
): StepResult {
  const tuning = fullTuning.whip
  const angle = aimAngle(state, action.aim)
  const swinging = {
    ...state,
    player: {
      ...state.player,
      whip: {
        kind: 'swinging' as const,
        aimAngle: angle,
        arcWidth: tuning.arcWidth,
        range: tuning.range,
        progress: 0,
      },
    },
  }
  const sector: Sector = {
    origin: state.player.position,
    aimAngle: angle,
    arcWidth: tuning.arcWidth,
    range: tuning.range,
  }
  const hits = sweep(swinging, sector, fullTuning)
  return {
    state: hits.state,
    events: [{ kind: 'whip-cracked', aimAngle: angle }, ...hits.events],
  }
}

/**
 * Counts the swing down, then starts a sweep if the player asked and the whip
 * is ready. All hits of a swing apply on the step it starts.
 */
export function createWhipRule(tuning: GameTuning): Rule {
  return (state, input) => {
    const whip = state.player.whip
    if (whip.kind === 'swinging') {
      const progress = whip.progress + input.stepSeconds / tuning.whip.swingSeconds
      const next =
        progress >= 1 ? { kind: 'ready' as const } : { ...whip, progress }
      return {
        state: { ...state, player: { ...state.player, whip: next } },
        events: [],
      }
    }
    const action = input.actions.find(
      (candidate): candidate is WhipAction => candidate.kind === 'whip',
    )
    if (action === undefined) return unchanged(state)
    return crack(state, action, tuning)
  }
}
