import { describe, expect, it } from 'vitest'
import { PortProgress, startTutorial } from '../core'
import type { Tutorial } from '../core'
import { deriveUpgradeNotices } from './upgrade-notices-model'
import { makeState } from './test-state'

describe('deriveUpgradeNotices', () => {
  it('lists nothing when the player cannot pay for anything', () => {
    expect(deriveUpgradeNotices(makeState('tv', { tokens: 0 }))).toEqual([])
  })

  it('lists the whip and a new Clod once they are affordable', () => {
    expect(deriveUpgradeNotices(makeState('tv', { tokens: 40 }))).toEqual([
      'Whip upgrade available',
      'New Clod available',
    ])
  })

  it('leaves out a Clod upgrade whose plan is still locked', () => {
    const notices = deriveUpgradeNotices(makeState('tv', { tokens: 1000 }))
    expect(notices).not.toContain('Clod upgrade available')
    expect(notices).not.toContain('House upgrade available')
  })

  it('waits for the tutorial to teach a purchase', () => {
    const notices = (tutorial: Tutorial) =>
      deriveUpgradeNotices(makeState('tv', { tokens: 40, tutorial }))
    expect(notices(startTutorial([]))).toEqual([])
    expect(notices(startTutorial(['whip-upgrade']))).toEqual(['Whip upgrade available'])
  })

  it('lists the house and Clod upgrades once unlocked and affordable', () => {
    const base = makeState('tv', {})
    const state = makeState('tv', {
      tokens: 1000,
      progress: new PortProgress({ stage: 'it-runs', completion: 0, completedStages: ['it-boots'] }),
      shop: base.shop.withOfficeUpgrade({ kind: 'available', price: 100 }),
    })
    expect(deriveUpgradeNotices(state)).toEqual([
      'House upgrade available',
      'Clod upgrade available',
      'Whip upgrade available',
      'New Clod available',
    ])
  })
})
