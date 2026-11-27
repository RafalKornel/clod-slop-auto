import { describe, expect, it } from 'vitest'
import { HIT_STOP_SECONDS, hitStopSeconds } from './hit-stop'

describe('hitStopSeconds', () => {
  it('does not freeze for whip hits on Clods or for nothing', () => {
    expect(hitStopSeconds([])).toBe(0)
    expect(
      hitStopSeconds([
        { kind: 'whip-cracked', aimAngle: 0, direction: 1 },
        { kind: 'clod-whipped', clodId: 'clod-1', tokensEarned: 2, motivationGained: 0.2, tokensCritical: false, motivationCritical: false },
      ]),
    ).toBe(0)
  })

  it('freezes on enemy hits, longer on criticals and defeats, and takes the longest', () => {
    const hit = { kind: 'enemy-hit', enemyId: 'enemy-1', enemyKind: 'troll', damage: 5 } as const
    expect(hitStopSeconds([{ ...hit, critical: false }])).toBe(HIT_STOP_SECONDS.enemyHit)
    expect(hitStopSeconds([{ ...hit, critical: true }])).toBe(HIT_STOP_SECONDS.enemyCritical)
    expect(
      hitStopSeconds([
        { ...hit, critical: false },
        { kind: 'enemy-defeated', enemyId: 'enemy-1', enemyKind: 'troll', tokensEarned: 25 },
      ]),
    ).toBe(HIT_STOP_SECONDS.enemyDefeated)
  })

  it('freezes on a spin release, longer for the long charge', () => {
    expect(hitStopSeconds([{ kind: 'whip-spun', power: 'charged' }])).toBe(HIT_STOP_SECONDS.spin)
    expect(hitStopSeconds([{ kind: 'whip-spun', power: 'overcharged' }])).toBe(HIT_STOP_SECONDS.longSpin)
  })
})
