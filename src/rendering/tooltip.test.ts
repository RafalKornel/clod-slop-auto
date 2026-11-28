import { describe, expect, it } from 'vitest'
import { enemyTooltip, tooltipCommands } from './tooltip'
import { makeDmcaAgent, makeState } from './test-fixtures'

describe('tooltips', () => {
  const state = makeState()
  const troll = state.enemies[0]

  it('shows the troll variant name, and its level on the second line', () => {
    if (troll === undefined) throw new Error('fixture')
    expect(enemyTooltip(troll)).toEqual({ title: 'ETA?? guy', subtitles: ['Lv 1'] })
  })

  it('shows the DMCA agent name, and what it does on the second line', () => {
    expect(enemyTooltip(makeDmcaAgent())).toEqual({
      title: 'DMCA agent',
      subtitles: ['Steals progress of decomp'],
    })
  })

  it('makes one tooltip command at the anchor', () => {
    const lines = { title: 'A', subtitles: ['B'] }
    expect(tooltipCommands(lines, { x: 50, y: 40 })).toEqual([
      { kind: 'tooltip', anchor: { x: 50, y: 40 }, lines },
    ])
  })
})
