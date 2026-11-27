import type { BuyOrder } from '../control/buy-controller'
import type { WalkTarget } from '../control/targets'
import type { Command } from './command'
import { decodeAction, vec2 } from './decode-action'
import {
  DecodeError,
  booleanField,
  choiceField,
  idField,
  integerField,
  isObject,
  numberField,
  objectField,
  optionalField,
  stringField,
} from './fields'
import type { Fields } from './fields'

/** Longest a single high-level command may play, so a player has to look again regularly. */
export const MAX_ORDER_SECONDS = 30
/** Longest raw `run`. */
const MAX_RUN_SECONDS = 3600
const DEFAULT_ORDER_SECONDS = 5
const MAX_FEEDBACK_CHARS = 20_000

function walkTarget(fields: Fields): WalkTarget {
  const value = fields['target']
  return isObject(value)
    ? { kind: 'point', point: vec2(value) }
    : { kind: 'id', id: stringField(fields, 'target') }
}

function buyOrder(fields: Fields): BuyOrder {
  const item = choiceField(fields, 'item', ['clod', 'desk', 'tier', 'office', 'whip'])
  switch (item) {
    case 'clod':
      return { item, deskId: idField(fields, 'target', 'desk') }
    case 'desk':
      return { item, spotId: idField(fields, 'target', 'spot') }
    case 'tier':
      return { item, clodId: idField(fields, 'target', 'clod') }
    case 'office':
    case 'whip':
      return { item }
  }
}

function orderSeconds(fields: Fields): number {
  return optionalField(fields, 'seconds', DEFAULT_ORDER_SECONDS, () =>
    numberField(fields, 'seconds', 0.1, MAX_ORDER_SECONDS),
  )
}

/** A command from untrusted JSON: `{"kind": ..., ...}`. Throws `DecodeError`. */
export function decodeCommand(fields: Fields): Command {
  const kind = choiceField(fields, 'kind', [
    'snapshot',
    'observe',
    'step',
    'run',
    'action',
    'seed',
    'reset',
    'pace',
    'quit',
    'wait',
    'walk',
    'whip',
    'buy',
    'feedback',
  ])
  switch (kind) {
    case 'step':
      return { kind, count: integerField(fields, 'count', 1, MAX_RUN_SECONDS * 60) }
    case 'run':
      return { kind, seconds: numberField(fields, 'seconds', 0, MAX_RUN_SECONDS) }
    case 'action':
      return { kind, action: decodeAction(objectField(fields, 'action')) }
    case 'seed':
      return { kind, seed: integerField(fields, 'seed', 0, 0xffffffff) }
    case 'pace':
      return { kind, mode: choiceField(fields, 'mode', ['fast', 'realtime']) }
    case 'wait':
      return {
        kind,
        seconds: orderSeconds(fields),
        untilTokens: optionalField(fields, 'untilTokens', 0, () =>
          numberField(fields, 'untilTokens', 0, Number.MAX_SAFE_INTEGER),
        ),
        interrupt: optionalField(fields, 'interrupt', true, () => booleanField(fields, 'interrupt')),
      }
    case 'walk':
      return { kind, target: walkTarget(fields) }
    case 'whip': {
      const target = optionalField(fields, 'target', 'here', () => stringField(fields, 'target'))
      return {
        kind,
        target: target === 'here' ? { kind: 'here' } : { kind: 'id', id: target },
        style: optionalField(fields, 'style', 'lash', () =>
          choiceField(fields, 'style', ['lash', 'spin', 'long-spin']),
        ),
        untilFull: optionalField(fields, 'untilFull', false, () => booleanField(fields, 'untilFull')),
        seconds: orderSeconds(fields),
      }
    }
    case 'buy':
      return { kind, order: buyOrder(fields) }
    case 'feedback': {
      const text = stringField(fields, 'text')
      if (text.length > MAX_FEEDBACK_CHARS) throw new DecodeError('"text" is too long')
      return { kind, text }
    }
    case 'snapshot':
    case 'observe':
    case 'reset':
    case 'quit':
      return { kind }
  }
}
