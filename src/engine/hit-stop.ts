import type { GameEvent } from '../core'

/** Freeze lengths in seconds. Short: enough to feel the weight, never enough to feel laggy. */
export const HIT_STOP_SECONDS = {
  enemyHit: 0.045,
  enemyCritical: 0.075,
  enemyDefeated: 0.1,
  spin: 0.05,
  longSpin: 0.09,
} as const

/** How long one event freezes the game. Hits on Clods and subagents never do: they come in streams. */
function freezeFor(event: GameEvent): number {
  switch (event.kind) {
    case 'enemy-hit':
      return event.critical ? HIT_STOP_SECONDS.enemyCritical : HIT_STOP_SECONDS.enemyHit
    case 'enemy-defeated':
      return HIT_STOP_SECONDS.enemyDefeated
    case 'whip-spun':
      return event.power === 'overcharged' ? HIT_STOP_SECONDS.longSpin : HIT_STOP_SECONDS.spin
    default:
      return 0
  }
}

/**
 * Hit-stop: seconds the simulation should pause after a step with these events, so a heavy whip
 * hit lands with weight. The longest freeze among the events wins; 0 means no pause.
 */
export function hitStopSeconds(events: readonly GameEvent[]): number {
  let longest = 0
  for (const event of events) longest = Math.max(longest, freezeFor(event))
  return longest
}
