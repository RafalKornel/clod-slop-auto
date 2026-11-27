import { Clod } from '../core'
import type { ClodId, DeskId, GameState, StepResult } from '../core'
import { withinRange } from './interaction'
import { rejected } from './purchase'
import type { GameTuning } from './tuning'

/**
 * Buys a free-tier Clod at an empty desk. Checks, in order: desk exists, player
 * in range, desk empty, enough tokens. The price does not change.
 */
export function buyClod(
  state: GameState,
  deskId: DeskId,
  tuning: GameTuning,
): StepResult {
  const desk = state.office.deskById(deskId)
  if (desk === null) return rejected(state, 'unknown-desk')
  if (!withinRange(state, desk.bounds, tuning.interaction.range)) {
    return rejected(state, 'out-of-range')
  }
  if (state.clods.some((clod) => clod.deskId === desk.id)) {
    return rejected(state, 'desk-occupied')
  }
  if (state.tokens < state.shop.clodPrice) return rejected(state, 'not-enough-tokens')
  const clodId: ClodId = `clod-${state.nextEntityNumber}`
  const clod = new Clod({
    id: clodId,
    deskId: desk.id,
    tier: 'free',
    motivation: tuning.shop.newClodMotivation,
    activity: { kind: 'working' },
    frenzy: { kind: 'calm' },
    progressTick: { seconds: 0, share: 0 },
  })
  return {
    state: state.pay(state.shop.clodPrice).addClod(clod),
    events: [{ kind: 'clod-purchased', clodId }],
  }
}
