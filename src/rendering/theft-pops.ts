import type { GameEvent, GameState } from '../core'
import type { BaselineTracker } from './baseline-tracker'
import type { NewFloater } from './floater'

/**
 * One `-N.N%` number at the TV for each `progress-stolen` event. The game emits one per
 * pop-up tick, already carrying the whole tick's share. Sized as progress by `tracker`.
 */
export function theftPops(
  events: readonly GameEvent[],
  current: GameState,
  tracker: BaselineTracker,
): readonly NewFloater[] {
  const pops: NewFloater[] = []
  const { bounds } = current.office.tv
  const anchor = { x: bounds.x + bounds.width / 2, y: bounds.y + bounds.height / 2 }
  for (const event of events) {
    if (event.kind !== 'progress-stolen') continue
    pops.push({
      kind: 'stolen',
      text: `-${(event.share * 100).toFixed(1)}%`,
      anchor,
      scale: tracker.scale('progress', event.share),
      critical: false,
    })
  }
  return pops
}
