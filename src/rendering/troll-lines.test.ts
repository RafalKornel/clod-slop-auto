import { describe, expect, it } from 'vitest'
import { TROLL_LINES, trollLine } from './troll-lines'

describe('trollLine', () => {
  it('always gives a line from the list', () => {
    for (let index = 0; index < 50; index += 1) {
      expect(TROLL_LINES).toContain(trollLine(`enemy-${index}`))
    }
  })

  it('gives a troll the same line every time', () => {
    expect(trollLine('enemy-7')).toBe(trollLine('enemy-7'))
  })

  it('gives trolls with different ids different lines', () => {
    const lines = new Set(Array.from({ length: 20 }, (_, index) => trollLine(`enemy-${index}`)))
    expect(lines.size).toBeGreaterThan(1)
  })
})
