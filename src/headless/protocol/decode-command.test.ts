import { describe, expect, it } from 'vitest'
import type { GameAction } from '../../core'
import { decodeAction } from './decode-action'
import { decodeCommand } from './decode-command'
import { DecodeError } from './fields'
import { decodeLine } from './line-handler'

const ACTIONS: readonly GameAction[] = [
  { kind: 'move', direction: { x: 1, y: 0 } },
  { kind: 'whip', aim: { kind: 'facing' } },
  { kind: 'whip', aim: { kind: 'point', target: { x: 2, y: 3 } } },
  { kind: 'whip-held' },
  { kind: 'interact' },
  { kind: 'buy-desk', spotId: 'spot-3' },
  { kind: 'buy-clod', deskId: 'desk-2' },
  { kind: 'upgrade-clod', clodId: 'clod-1' },
  { kind: 'upgrade-office' },
  { kind: 'upgrade-whip' },
  { kind: 'debug', command: { kind: 'add-tokens', amount: 5 } },
  { kind: 'debug', command: { kind: 'add-progress', share: 0.5 } },
  { kind: 'debug', command: { kind: 'jump-to-stage', stage: 'it-runs' } },
  { kind: 'debug', command: { kind: 'upgrade-office' } },
  { kind: 'debug', command: { kind: 'upgrade-whip' } },
  { kind: 'debug', command: { kind: 'set-whip-level', level: 2 } },
  { kind: 'debug', command: { kind: 'set-whip-lab', lab: { look: 'both', hitStop: false, shake: true } } },
  { kind: 'debug', command: { kind: 'toggle-recursive-subagents' } },
  { kind: 'debug', command: { kind: 'toggle-progress-mode' } },
]

describe('decodeAction', () => {
  it.each(ACTIONS)('reads back $kind', (action) => {
    expect(decodeAction(JSON.parse(JSON.stringify(action)))).toEqual(action)
  })

  it('rejects a malformed id', () => {
    expect(() => decodeAction({ kind: 'buy-clod', deskId: 'clod-1' })).toThrow(DecodeError)
  })
})

describe('decodeCommand', () => {
  it('fills in the defaults of a whip order', () => {
    expect(decodeCommand({ kind: 'whip' })).toEqual({
      kind: 'whip',
      target: { kind: 'here' },
      style: 'lash',
      untilFull: false,
      seconds: 5,
    })
  })

  it('reads a walk to a point and to an id', () => {
    expect(decodeCommand({ kind: 'walk', target: { x: 1, y: 2 } })).toEqual({
      kind: 'walk',
      target: { kind: 'point', point: { x: 1, y: 2 } },
    })
    expect(decodeCommand({ kind: 'walk', target: 'tv' })).toEqual({
      kind: 'walk',
      target: { kind: 'id', id: 'tv' },
    })
  })

  it('rejects an order that is too long and an unknown kind', () => {
    expect(() => decodeCommand({ kind: 'wait', seconds: 31 })).toThrow(DecodeError)
    expect(() => decodeCommand({ kind: 'dance' })).toThrow(DecodeError)
  })
})

describe('decodeLine', () => {
  it('reports bad JSON without an id, and a bad command with its id', () => {
    expect(decodeLine('nope')).toMatchObject({ kind: 'invalid', id: null })
    expect(decodeLine('{"id":4,"kind":"dance"}')).toMatchObject({ kind: 'invalid', id: 4 })
    expect(decodeLine('{"kind":"observe"}')).toMatchObject({ kind: 'invalid', id: null })
  })
})
