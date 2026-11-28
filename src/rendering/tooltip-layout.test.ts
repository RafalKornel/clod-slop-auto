import { describe, expect, it } from 'vitest'
import { tooltipLayout } from './tooltip-layout'

describe('tooltipLayout', () => {
  const layout = tooltipLayout({ title: 'A', subtitles: ['a longer line'] }, { x: 50, y: 100 })

  it('ends the backing at the anchor, centred on it', () => {
    expect(layout.backing.y + layout.backing.height).toBe(100)
    expect(layout.backing.x + layout.backing.width / 2).toBe(50)
  })

  it('puts a bold title over smaller lines, all inside the backing', () => {
    const [title, line] = layout.rows
    if (title === undefined || line === undefined) throw new Error('rows')
    expect(title).toMatchObject({ text: 'A', bold: true })
    expect(line.bold).toBe(false)
    expect(line.size).toBeLessThan(title.size)
    expect(title.position.y).toBeLessThan(line.position.y)
    expect(title.position.y).toBeGreaterThan(layout.backing.y)
    expect(line.position.y).toBeLessThan(100)
  })
})
