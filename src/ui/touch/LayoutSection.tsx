import { hudStyles } from '../hud-styles'
import type { LayoutMode, PhoneZoom } from './layout-model'
import type { LayoutControl } from './use-layout'

const MODES: readonly { readonly mode: LayoutMode; readonly label: string }[] = [
  { mode: 'auto', label: 'Auto' },
  { mode: 'vertical', label: 'Vertical' },
]
const ZOOMS: readonly PhoneZoom[] = [1, 2]

/** A choice in the debug menu: dim when it is the current one. */
function Choice({
  label,
  current,
  choose,
}: {
  readonly label: string
  readonly current: boolean
  readonly choose: () => void
}) {
  return (
    <button
      type="button"
      tabIndex={-1}
      aria-pressed={current}
      style={{ ...hudStyles.actionButton, ...(current ? hudStyles.actionButtonDim : {}) }}
      onClick={choose}
    >
      {label}
    </button>
  )
}

/** Debug switches for the layout. They only change the view, so they stay out of `dispatch`. */
export function LayoutSection({ control }: { readonly control: LayoutControl }) {
  return (
    <>
      <div style={hudStyles.heading}>Layout (Vertical shows touch controls on any device)</div>
      <div style={hudStyles.debugRow}>
        {MODES.map(({ mode, label }) => (
          <Choice
            key={mode}
            label={label}
            current={control.mode === mode}
            choose={() => {
              control.setMode(mode)
            }}
          />
        ))}
      </div>
      <div style={hudStyles.heading}>Phone zoom (phone screens and forced Vertical)</div>
      <div style={hudStyles.debugRow}>
        {ZOOMS.map((zoom) => (
          <Choice
            key={zoom}
            label={`${zoom}x`}
            current={control.phoneZoom === zoom}
            choose={() => {
              control.setPhoneZoom(zoom)
            }}
          />
        ))}
      </div>
    </>
  )
}
