import { formatAmount } from '../core'
import type { ClodId, GameEvent, GameState, Vec2 } from '../core'
import type { BaselineTracker } from './baseline-tracker'
import type { NewFloater } from './floater'

/** Each working Clod pops its own steady income this often, in simulated seconds. */
export const INCOME_TICK_SECONDS = 1

/** Float error allowed when reading a tick or a whole token. Small steps summed over time can land a hair under. */
const EPSILON = 1e-9

/** Income a Clod has earned since its last pop-up. */
export type IncomeTally = {
  /** Tokens (fractional) earned and not yet shown. */
  readonly pending: number
  /** Simulated seconds counted towards the next tick. */
  readonly elapsed: number
}

/**
 * Adds each working Clod's income to its tally, counting simulated seconds (not the wall clock).
 * A tally pops once its simulated seconds reach `INCOME_TICK_SECONDS`: the step that completes
 * the tick is included, so a Clod working steadily at N tokens a second pops exactly N each tick
 * (a `+N T` number at the Clod). Seconds beyond the tick carry over, and so does the fraction of
 * a token that is not whole, so nothing is lost or invented by rounding. A tally with no whole
 * token shows nothing.
 */
export function incomePops(
  events: readonly GameEvent[],
  current: GameState,
  tallies: Map<ClodId, IncomeTally>,
  tracker: BaselineTracker,
): NewFloater[] {
  const pops: NewFloater[] = []
  for (const event of events) {
    if (event.kind !== 'clod-income') continue
    const tally = tallies.get(event.clodId) ?? { pending: 0, elapsed: 0 }
    const pending = tally.pending + event.tokens
    const elapsed = tally.elapsed + event.seconds
    const anchor = anchorOf(event.clodId, current)
    if (anchor === null || elapsed < INCOME_TICK_SECONDS - EPSILON) {
      tallies.set(event.clodId, { pending, elapsed })
      continue
    }
    const whole = Math.floor(pending + EPSILON)
    const remainder = Math.max(0, pending - whole)
    tallies.set(event.clodId, {
      pending: remainder,
      elapsed: Math.max(0, elapsed - INCOME_TICK_SECONDS),
    })
    if (whole <= 0) continue
    pops.push({
      kind: 'tokens',
      text: `+${formatAmount(whole)}`,
      anchor,
      scale: tracker.scale('tokens', whole),
      critical: false,
    })
  }
  return pops
}

/** Where a Clod is drawn in the office, or null if it is not found. */
function anchorOf(clodId: ClodId, current: GameState): Vec2 | null {
  const clod = current.clodById(clodId)
  return clod === null ? null : current.office.positionOf(clod)
}
