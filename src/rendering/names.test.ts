import { describe, expect, it } from 'vitest'
import { clodName, enemyName } from './names'
import { makeDmcaAgent } from './test-fixtures'

describe('names', () => {
  it('derives a Clod name from its id', () => {
    expect(clodName('clod-3')).toBe('Clod #3')
    expect(clodName('weird')).toBe('weird')
  })

  it('names a DMCA agent', () => {
    expect(enemyName(makeDmcaAgent())).toBe('DMCA agent')
  })
})
