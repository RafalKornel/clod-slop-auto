import { describe, expect, it } from 'vitest'
import type { GameEvent } from '../core'
import { createBaselineTracker } from './baseline-tracker'
import { sizeScale } from './floater'
import { makeState } from './test-fixtures'
import { theftPops } from './theft-pops'

const BASELINES = { tokens: 5, damage: 1, progress: 0.01 }

const stolen = (share: number): GameEvent => ({
  kind: 'progress-stolen',
  enemyId: 'enemy-2',
  enemyKind: 'dmca-agent',
  share,
})

describe('theftPops', () => {
  const state = makeState()

  it('shows each theft as its own -N.N% number at the TV, never critical', () => {
    const pops = theftPops([stolen(0.001), stolen(0.02)], state, createBaselineTracker(BASELINES))
    const tv = state.office.tv.bounds
    const anchor = { x: tv.x + tv.width / 2, y: tv.y + tv.height / 2 }
    expect(pops).toEqual([
      expect.objectContaining({ kind: 'stolen', text: '-0.1%', anchor, critical: false }),
      expect.objectContaining({ kind: 'stolen', text: '-2.0%', anchor, critical: false }),
    ])
  })

  it('sizes the number against the progress baseline', () => {
    const [pop] = theftPops([stolen(0.02)], state, createBaselineTracker(BASELINES))
    expect(pop?.scale).toBeCloseTo(sizeScale(0.02, BASELINES.progress))
  })

  it('ignores other events', () => {
    const events: GameEvent[] = [{ kind: 'clod-progressed', clodId: 'clod-1', share: 0.01, critical: false }]
    expect(theftPops(events, state, createBaselineTracker(BASELINES))).toEqual([])
  })
})
