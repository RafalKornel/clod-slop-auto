import { describe, expect, it } from 'vitest'
import { clodTooltip, enemyTooltip, tooltipCommands } from './tooltip'
import { makeState } from './test-fixtures'

describe('tooltips', () => {
  const state = makeState()
  const clod = state.clods[0]
  const troll = state.enemies[0]

  it('shows the Clod tier in the header and its state in the subheader', () => {
    if (clod === undefined) throw new Error('fixture')
    expect(clodTooltip(clod)).toEqual({ title: 'Clod (Free)', subtitle: 'working' })
  })

  it('shows the troll variant name only', () => {
    if (troll === undefined) throw new Error('fixture')
    expect(enemyTooltip(troll)).toEqual({ title: 'ETA?? guy', subtitle: '' })
  })

  it('draws a box ending at the anchor with one text per line', () => {
    const commands = tooltipCommands({ title: 'A', subtitle: 'B' }, { x: 50, y: 40 })
    const [box] = commands
    if (box === undefined || box.kind !== 'rect') throw new Error('box')
    expect(box.bounds.y + box.bounds.height).toBe(40)
    expect(commands.filter((c) => c.kind === 'text')).toHaveLength(2)
  })
})
