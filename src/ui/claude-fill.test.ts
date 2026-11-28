import { describe, expect, it } from 'vitest'
import { ART_PALETTE } from '../assets'
import { FACE_FILL_ROWS, firstFilledRow, isHeadBorder } from './claude-fill'

describe('isHeadBorder', () => {
  const ink = ART_PALETTE.O

  it.each([
    ['top', { x: 1, y: 1, width: 14 }],
    ['bottom', { x: 1, y: 15, width: 14 }],
    ['left', { x: 0, y: 6, width: 1 }],
    ['right', { x: 15, y: 6, width: 1 }],
  ])('includes the %s edge', (_, run) => {
    expect(isHeadBorder({ ...run, color: ink })).toBe(true)
  })

  it('leaves out ink inside the head', () => {
    expect(isHeadBorder({ x: 4, y: 7, width: 2, color: ink })).toBe(false)
  })

  it('leaves out other colours on an edge', () => {
    expect(isHeadBorder({ x: 1, y: 1, width: 14, color: ART_PALETTE.N })).toBe(false)
  })
})

describe('firstFilledRow', () => {
  it('fills the whole head at full motivation', () => {
    expect(firstFilledRow(1)).toBe(15 - FACE_FILL_ROWS)
  })

  it('fills nothing above the bottom outline at zero', () => {
    expect(firstFilledRow(0)).toBe(15)
  })

  it('fills from the bottom up', () => {
    expect(firstFilledRow(0.5)).toBe(8)
  })

  it('keeps one row for the smallest motivation', () => {
    expect(firstFilledRow(0.001)).toBe(14)
  })
})
