import { STAGE_ORDER } from '../../core'
import type { DebugCommand, GameAction, Vec2, WhipAim } from '../../core'
import { booleanField, choiceField, idField, numberField, objectField } from './fields'
import type { Fields } from './fields'

const ANY = Number.MAX_SAFE_INTEGER

export function vec2(fields: Fields): Vec2 {
  return { x: numberField(fields, 'x', -ANY, ANY), y: numberField(fields, 'y', -ANY, ANY) }
}

function whipAim(fields: Fields): WhipAim {
  const kind = choiceField(fields, 'kind', ['facing', 'point'])
  return kind === 'facing' ? { kind } : { kind, target: vec2(objectField(fields, 'target')) }
}

function debugCommand(fields: Fields): DebugCommand {
  const kind = choiceField(fields, 'kind', [
    'add-tokens',
    'add-progress',
    'jump-to-stage',
    'upgrade-office',
    'upgrade-whip',
    'set-whip-level',
    'set-whip-lab',
    'toggle-recursive-subagents',
    'toggle-progress-mode',
  ])
  switch (kind) {
    case 'add-tokens':
      return { kind, amount: numberField(fields, 'amount', 0, ANY) }
    case 'add-progress':
      return { kind, share: numberField(fields, 'share', 0, 1) }
    case 'jump-to-stage':
      return { kind, stage: choiceField(fields, 'stage', STAGE_ORDER) }
    case 'set-whip-level':
      return { kind, level: numberField(fields, 'level', 0, ANY) }
    case 'set-whip-lab': {
      const lab = objectField(fields, 'lab')
      return {
        kind,
        lab: {
          look: choiceField(lab, 'look', ['rope', 'sweep', 'both']),
          hitStop: booleanField(lab, 'hitStop'),
          shake: booleanField(lab, 'shake'),
        },
      }
    }
    case 'upgrade-office':
    case 'upgrade-whip':
    case 'toggle-recursive-subagents':
    case 'toggle-progress-mode':
      return { kind }
  }
}

/** Any `GameAction`, from untrusted JSON. */
export function decodeAction(fields: Fields): GameAction {
  const kind = choiceField(fields, 'kind', [
    'move',
    'whip',
    'whip-held',
    'interact',
    'buy-desk',
    'buy-clod',
    'upgrade-clod',
    'upgrade-office',
    'upgrade-whip',
    'debug',
  ])
  switch (kind) {
    case 'move':
      return { kind, direction: vec2(objectField(fields, 'direction')) }
    case 'whip':
      return { kind, aim: whipAim(objectField(fields, 'aim')) }
    case 'buy-desk':
      return { kind, spotId: idField(fields, 'spotId', 'spot') }
    case 'buy-clod':
      return { kind, deskId: idField(fields, 'deskId', 'desk') }
    case 'upgrade-clod':
      return { kind, clodId: idField(fields, 'clodId', 'clod') }
    case 'debug':
      return { kind, command: debugCommand(objectField(fields, 'command')) }
    case 'whip-held':
    case 'interact':
    case 'upgrade-office':
    case 'upgrade-whip':
      return { kind }
  }
}
