import type { ClaudePanelView } from './claude-panel-model'
import { hudStyles } from './hud-styles'

/**
 * The Claude count and one row per Clod: status, tier and a frenzy marker. Read only, and
 * like the status box it takes no pointer events, so clicks pass through to the canvas.
 */
export function ClaudePanel({ view }: { readonly view: ClaudePanelView }) {
  return (
    <div style={hudStyles.claudePanel}>
      <div style={hudStyles.heading}>{view.countLabel}</div>
      <div style={hudStyles.claudeRows}>
        {view.rows.map((row) => (
          <div key={row.id} style={hudStyles.claudeRow}>
            <span
              style={row.status === 'being-attacked' ? hudStyles.claudeAttacked : hudStyles.claudeStatus}
            >
              {row.statusLabel}
            </span>
            <span style={hudStyles.claudeFrenzy}>{row.frenzied ? 'Frenzy' : ''}</span>
            <span style={hudStyles.claudeTier}>{row.tierLabel}</span>
          </div>
        ))}
      </div>
    </div>
  )
}
