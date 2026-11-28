import { describe, expect, it } from 'vitest'
import { activityName, clodName, enemyName, tierName, trollName } from './names'
import { makeDmcaAgent } from './test-fixtures'
import { Troll } from '../core'
import type { TrollLevel, TrollVariant } from '../core'

function troll(variant: TrollVariant, level: TrollLevel = 1): Troll {
  return new Troll({
    id: 'enemy-1',
    variant,
    level,
    position: { x: 0, y: 0 },
    radius: 10,
    health: 100,
    maxHealth: 100,
    secondsUntilAttack: 0,
    push: { kind: 'none' },
    activity: { kind: 'roaming', heading: 0, secondsUntilTurn: 0 },
  })
}

describe('names', () => {
  it('derives a Clod name from its id', () => {
    expect(clodName('clod-3')).toBe('Clod #3')
    expect(clodName('weird')).toBe('weird')
  })

  it('names tiers, states and troll variants', () => {
    expect(tierName('ultra')).toBe('Ultra')
    expect(activityName({ kind: 'rate-limited', remainingSeconds: 1, position: null })).toBe('rate-limited')
    expect(activityName({ kind: 'working' })).toBe('working')
    expect(trollName(troll('eta-guy'))).toBe('ETA?? guy')
    expect(trollName(troll('old-gpu-guy'))).toBe('Old GPU guy')
    expect(trollName(troll('fake-download-guy'))).toBe('Fake download guy')
  })

  it('names a level 4 troll "Huge troll"', () => {
    expect(trollName(troll('eta-guy', 4))).toBe('Huge troll')
  })

  it('names a DMCA agent', () => {
    expect(enemyName(makeDmcaAgent())).toBe('DMCA agent')
  })
})
