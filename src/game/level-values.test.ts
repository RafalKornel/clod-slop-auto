import { describe, expect, it } from 'vitest'
import { valueAtLevel } from './level-values'

describe('valueAtLevel', () => {
  it('reads level 1 from index 0 and clamps to the list', () => {
    expect([0, 1, 2, 3, 9].map((level) => valueAtLevel([10, 20, 30], level))).toEqual([10, 10, 20, 30, 30])
  })
})
