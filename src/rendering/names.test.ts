import { describe, expect, it } from 'vitest'
import { activityName, clodName, enemyName, tierName, trollName } from './names'
import { makeDmcaAgent } from './test-fixtures'

describe('names', () => {
  it('derives a Clod name from its id', () => {
    expect(clodName('clod-3')).toBe('Clod #3')
    expect(clodName('weird')).toBe('weird')
  })

  it('names tiers, states and troll variants', () => {
    expect(tierName('ultra')).toBe('Ultra')
    expect(activityName({ kind: 'rate-limited', remainingSeconds: 1, position: null })).toBe('rate-limited')
    expect(activityName({ kind: 'working' })).toBe('working')
    expect(trollName('eta-guy')).toBe('ETA?? guy')
    expect(trollName('old-gpu-guy')).toBe('Old GPU guy')
    expect(trollName('fake-download-guy')).toBe('Fake download guy')
  })

  it('names a DMCA agent', () => {
    expect(enemyName(makeDmcaAgent())).toBe('DMCA agent')
  })
})
