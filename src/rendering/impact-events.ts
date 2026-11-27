import { normalize, subtract, ZERO } from '../core'
import type { GameEvent, GameState, Vec2 } from '../core'
import type { Impact, ImpactTarget, ImpactWeight } from './impact'

/** Unit direction from the player to `at`, zero when they coincide. */
function awayFromPlayer(state: GameState, at: Vec2): Vec2 {
  const offset = subtract(at, state.player.position)
  return offset.x === 0 && offset.y === 0 ? ZERO : normalize(offset)
}

function impactAt(
  state: GameState,
  at: Vec2 | null,
  target: ImpactTarget,
  weight: ImpactWeight,
  now: number,
): Impact | null {
  if (at === null) return null
  return { at, direction: awayFromPlayer(state, at), target, weight, startedAt: now }
}

/**
 * Whip impacts for one step's events: a hit on a Clod or subagent is light, on an enemy heavy (a
 * critical or a defeat huge), and a spin's release shakes the screen. Positions come from the
 * current state, then `previous` for something removed this step.
 */
export function impactsForEvents(
  events: readonly GameEvent[],
  previous: GameState,
  current: GameState,
  now: number,
): readonly Impact[] {
  const impacts: (Impact | null)[] = []
  for (const event of events) {
    switch (event.kind) {
      case 'clod-whipped': {
        const clod = current.clodById(event.clodId)
        const at = clod === null ? null : current.office.positionOf(clod)
        impacts.push(impactAt(current, at, { kind: 'clod', clodId: event.clodId }, 'light', now))
        break
      }
      case 'subagent-whipped': {
        const find = (state: GameState) => state.subagents.find((subagent) => subagent.id === event.subagentId)
        const subagent = find(current) ?? find(previous)
        const at = subagent === undefined ? null : subagent.position
        impacts.push(impactAt(current, at, { kind: 'subagent', subagentId: event.subagentId }, 'light', now))
        break
      }
      case 'enemy-hit': {
        const enemy = current.enemyById(event.enemyId) ?? previous.enemyById(event.enemyId)
        const weight = event.critical ? 'huge' : 'heavy'
        impacts.push(impactAt(current, enemy?.position ?? null, { kind: 'enemy', enemyId: event.enemyId }, weight, now))
        break
      }
      case 'enemy-defeated': {
        const enemy = previous.enemyById(event.enemyId)
        impacts.push(impactAt(current, enemy?.position ?? null, { kind: 'enemy', enemyId: event.enemyId }, 'huge', now))
        break
      }
      case 'whip-spun':
        impacts.push(impactAt(current, current.player.position, { kind: 'none' }, event.power === 'overcharged' ? 'huge' : 'heavy', now))
        break
      default:
        break
    }
  }
  return impacts.filter((impact): impact is Impact => impact !== null)
}
