import type { ActionSink } from '../core'
import type { BuyClodStatus, ShopView } from './hud-model'
import { hudStyles } from './hud-styles'

function hintFor(status: BuyClodStatus): string {
  switch (status.kind) {
    case 'available':
      return ''
    case 'not-enough-tokens':
      return `Need ${status.missing} more`
    case 'no-free-desk':
      return 'No free desk'
  }
}

/**
 * Stays clickable when blocked, so the game can answer with its own
 * `purchase-rejected` event (sound, feedback). It only looks disabled.
 */
export function BuyClodButton({
  shop,
  dispatch,
}: {
  readonly shop: ShopView
  readonly dispatch: ActionSink
}) {
  const blocked = shop.status.kind !== 'available'
  return (
    <div>
      <button
        type="button"
        aria-disabled={blocked}
        style={{
          ...hudStyles.button,
          ...(blocked ? hudStyles.buttonBlocked : {}),
        }}
        onClick={() => {
          if (shop.targetDeskId === null) return
          dispatch({ kind: 'buy-clod', deskId: shop.targetDeskId })
        }}
      >
        {shop.buyLabel}
      </button>
      <div style={hudStyles.hint}>{hintFor(shop.status)}</div>
    </div>
  )
}
