import { describe, expect, it } from 'vitest'
import { clodTooltip, enemyTooltip, tooltipCommands } from './tooltip'
import { TEST_CAPACITY, makeDmcaAgent, makeState } from './test-fixtures'

describe('tooltips', () => {
  const state = makeState()
  const clod = state.clods[0]
  const troll = state.enemies[0]

  it('shows the Clod tier in the header and its state and motivation in points in the subheader', () => {
    if (clod === undefined) throw new Error('fixture')
    expect(clodTooltip(clod, TEST_CAPACITY.free, '')).toEqual({ title: 'Clod (Free)', subtitles: ['working, 50/100'] })
    const max = clod.upgradedTo('max')
    expect(clodTooltip(max, TEST_CAPACITY.max, '')).toEqual({ title: 'Clod (Max)', subtitles: ['working, 75/150'] })
  })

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

  it('shows the frenzy time left, rounded up, while frenzied', () => {
    if (clod === undefined) throw new Error('fixture')
    const frenzy = clod.startFrenzy(3.2)
    expect(clodTooltip(frenzy, TEST_CAPACITY.free, '').subtitles).toEqual(['working, 50/100, frenzy 4s'])
    expect(clodTooltip(clod.startFrenzy(1), TEST_CAPACITY.free, '').subtitles).toEqual(['working, 50/100, frenzy 1s'])
  })

  it('shows no frenzy while calm or cooling down', () => {
    if (clod === undefined) throw new Error('fixture')
    expect(clodTooltip(clod, TEST_CAPACITY.free, '').subtitles).toEqual(['working, 50/100'])
    expect(clodTooltip(clod.startFrenzy(3).endFrenzy(2), TEST_CAPACITY.free, '').subtitles).toEqual(['working, 50/100'])
  })

  it('lists the subagents on a third line', () => {
    if (clod === undefined) throw new Error('fixture')
    expect(clodTooltip(clod, TEST_CAPACITY.free, 'H 0/1').subtitles).toEqual(['working, 50/100', 'H 0/1'])
  })

  it('draws a box ending at the anchor with one text per line', () => {
    const commands = tooltipCommands({ title: 'A', subtitles: ['B'] }, { x: 50, y: 40 })
    const [box] = commands
    if (box === undefined || box.kind !== 'rect') throw new Error('box')
    expect(box.bounds.y + box.bounds.height).toBe(40)
    expect(commands.filter((c) => c.kind === 'text')).toHaveLength(2)
  })
})
