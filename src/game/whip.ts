import { add, clamp, distance, normalize, scale, subtract } from '../core'
import type {
  Clod,
  Direction,
  GameAction,
  GameEvent,
  GameState,
  StepResult,
  Vec2,
  WhipAim,
} from '../core'
import type { Rule } from './step-result'
import { unchanged } from './step-result'
import { nearestTrollInReach, removeTroll } from './trolls'
import type { GameTuning } from './tuning'

const FACING_VECTORS: Readonly<Record<Direction, Vec2>> = {
  up: { x: 0, y: -1 },
  down: { x: 0, y: 1 },
  left: { x: -1, y: 0 },
  right: { x: 1, y: 0 },
}

type WhipAction = Extract<GameAction, { readonly kind: 'whip' }>

type Outcome = {
  readonly clod: Clod
  readonly events: readonly GameEvent[]
  readonly tokens: number
}

/** Where the whip lands: along the facing, or towards the point, limited to `range`. */
export function whipTarget(
  state: GameState,
  aim: WhipAim,
  range: number,
): Vec2 {
  const origin = state.player.position
  if (aim.kind === 'facing') {
    return add(origin, scale(FACING_VECTORS[state.player.facing], range))
  }
  const reach = clamp(distance(aim.target, origin), 0, range)
  return add(origin, scale(normalize(subtract(aim.target, origin)), reach))
}

/** Tokens grow linearly as motivation falls. */
export function tokensForWhip(motivation: number, maxTokens: number): number {
  return Math.round(maxTokens * (1 - clamp(motivation, 0, 1)))
}

function nearestClodInReach(
  state: GameState,
  target: Vec2,
  hitRadius: number,
): Clod | null {
  let best: Clod | null = null
  let bestDistance = hitRadius
  for (const clod of state.clods) {
    const desk = state.office.desks.find((d) => d.id === clod.deskId)
    if (desk === undefined) continue
    const gap = distance(desk.seat, target)
    if (gap <= bestDistance) {
      best = clod
      bestDistance = gap
    }
  }
  return best
}

function applyWhipToClod(clod: Clod, tuning: GameTuning['whip']): Outcome {
  if (clod.activity.kind === 'rate-limited') {
    return { clod, events: [], tokens: 0 }
  }
  if (clod.motivation >= tuning.overWhipFrom) {
    return {
      clod: {
        ...clod,
        activity: {
          kind: 'rate-limited',
          remainingSeconds: tuning.rateLimitSeconds,
        },
      },
      events: [{ kind: 'clod-rate-limited', clodId: clod.id }],
      tokens: 0,
    }
  }
  if (clod.motivation < tuning.usefulBelow) {
    const tokens = tokensForWhip(clod.motivation, tuning.maxTokens)
    const activity =
      clod.activity.kind === 'slacking'
        ? { kind: 'working' as const }
        : clod.activity
    return {
      clod: { ...clod, motivation: 1, activity },
      events: [{ kind: 'clod-whipped', clodId: clod.id, tokensEarned: tokens }],
      tokens,
    }
  }
  return { clod, events: [], tokens: 0 }
}

function crack(
  state: GameState,
  action: WhipAction,
  tuning: GameTuning['whip'],
): StepResult {
  const target = whipTarget(state, action.aim, tuning.range)
  const aimAngle = Math.atan2(
    target.y - state.player.position.y,
    target.x - state.player.position.x,
  )
  const events: GameEvent[] = [{ kind: 'whip-cracked', aimAngle }]
  const player = {
    ...state.player,
    whip: {
      kind: 'swinging' as const,
      aimAngle,
      arcWidth: tuning.arcWidth,
      range: tuning.range,
      progress: 0,
    },
  }
  // D2: hit everything in the arc instead of the single point at `target`.
  const troll = nearestTrollInReach(state, target, tuning.hitRadius)
  if (troll !== null) {
    // A troll in reach takes the whip instead of any Clod.
    const removed = removeTroll({ ...state, player }, troll.id)
    return { state: removed.state, events: [...events, ...removed.events] }
  }
  const hit = nearestClodInReach(state, target, tuning.hitRadius)
  if (hit === null) return { state: { ...state, player }, events }
  const outcome = applyWhipToClod(hit, tuning)
  events.push(...outcome.events)
  return {
    state: {
      ...state,
      player,
      tokens: state.tokens + outcome.tokens,
      clods: state.clods.map((c) => (c.id === hit.id ? outcome.clod : c)),
    },
    events,
  }
}

/** Counts the swing down, then cracks the whip if the player asked and it is ready. */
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
    return crack(state, action, tuning.whip)
  }
}
