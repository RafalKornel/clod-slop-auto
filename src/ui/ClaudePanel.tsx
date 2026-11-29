import { ClaudeIcon } from './ClaudeIcon'
import { PixelIcon } from './PixelIcon'
import { CLAUDE_LEVELS } from './claude-panel-model'
import type { ClaudeSlot } from './claude-panel-model'
import { hudStyles } from './hud-styles'
import type { HudLook } from './hud-styles'

/** One pip per level, lit up to the Claude's own. An empty slot keeps the height, unseen. */
export function LevelPips({ level }: { readonly level: number }) {
  return (
    <div style={level === 0 ? hudStyles.claudePipsHidden : hudStyles.claudePips}>
      {Array.from({ length: CLAUDE_LEVELS }, (_, index) => (
        <span key={index} style={index < level ? hudStyles.claudePipLit : hudStyles.claudePip} />
      ))}
    </div>
  )
}

function Slot({ slot, look }: { readonly slot: ClaudeSlot; readonly look: HudLook }) {
  return (
    <div style={hudStyles.claudeSlot}>
      {slot.kind === 'empty' ? (
        <PixelIcon
          sprite="claude-face-empty"
          style={{
            ...hudStyles.claudeFaceEmpty,
            ...(slot.hasDesk ? look.openFace : look.emptyFace),
          }}
        />
      ) : (
        <ClaudeIcon slot={slot} />
      )}
      <LevelPips level={slot.kind === 'empty' ? 0 : slot.level} />
    </div>
  )
}

/**
 * The Claudes as a row of face icons, like the wanted stars of an open-world crime game: the
 * expression shows the state, the fill of the head the motivation, and the pips the level.
 * The nearest Claude within whip reach has a yellow border. An empty slot is dimmed by the look,
 * less so when a desk waits for its Claude.
 * Read only: it takes no pointer events, so clicks pass through to the canvas.
 */
export function ClaudePanel({
  slots,
  look,
}: {
  readonly slots: readonly ClaudeSlot[]
  readonly look: HudLook
}) {
  return (
    <div
      data-tutorial="claude-panel"
      style={{ ...hudStyles.claudePanel, ...hudStyles.rowEnd, ...hudStyles.gapBelowFaces }}
    >
      {slots.map((slot, index) => (
        <Slot key={slot.kind === 'empty' ? `empty-${index}` : slot.id} slot={slot} look={look} />
      ))}
    </div>
  )
}
