import type { GameEvent, GameState } from '../core'
import type { BaselineTracker } from './baseline-tracker'
import type { NewFloater } from './floater'

/** Up to 2 decimals without trailing zeros: 0.25 is "0.25", 3 is "3". */
export function tokenAmount(tokens: number): string {
  return String(Math.round(tokens * 100) / 100)
}

/**
 * One `+N T` number at a subagent for each `subagent-whipped` event. The position comes from
 * `previous` first (the subagent may be gone from `current`). A subagent that cannot be found, or
 * a payout that would read as 0, gives no number. Passive subagent income has no number of its
 * own: it is part of its Clod's `clod-income`.
 */
export function subagentPops(
  events: readonly GameEvent[],
  previous: GameState,
  current: GameState,
  tracker: BaselineTracker,
): NewFloater[] {
  const pops: NewFloater[] = []
  for (const event of events) {
    if (event.kind !== 'subagent-whipped') continue
    const text = tokenAmount(event.tokensEarned)
    const matches = (subagent: { readonly id: string }) => subagent.id === event.subagentId
    const subagent = previous.subagents.find(matches) ?? current.subagents.find(matches)
    if (subagent === undefined || !(Number(text) > 0)) continue
    pops.push({
      kind: 'tokens',
      text: `+${text} T`,
      anchor: subagent.position,
      scale: tracker.scale('tokens', event.tokensEarned),
      critical: event.critical,
    })
  }
  return pops
}
