import { describe, expect, it } from 'vitest'
import { dmcaLevelFor } from './dmca-level'

describe('dmcaLevelFor', () => {
  it('gives level 1 at the first office level an agent spawns, one more per office level', () => {
    expect(dmcaLevelFor(2, 2)).toBe(1)
    expect(dmcaLevelFor(3, 2)).toBe(2)
    expect(dmcaLevelFor(4, 2)).toBe(3)
    expect(dmcaLevelFor(5, 2)).toBe(4)
  })

  it('stays at level 4 from office level 5 on', () => {
    expect(dmcaLevelFor(6, 2)).toBe(4)
    expect(dmcaLevelFor(9, 2)).toBe(4)
  })

  it('follows the minimum office level', () => {
    expect(dmcaLevelFor(3, 3)).toBe(1)
    expect(dmcaLevelFor(4, 1)).toBe(4)
  })
})
