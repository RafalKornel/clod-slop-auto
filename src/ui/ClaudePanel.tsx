import type { SpriteId } from '../assets'
import { PixelIcon } from './PixelIcon'
import { CLAUDE_LEVELS } from './claude-panel-model'
import type { ClaudeFace, ClaudeSlot } from './claude-panel-model'
import { hudStyles } from './hud-styles'
import type { HudLook } from './hud-styles'

const FACE_SPRITES: Readonly<Record<ClaudeFace, SpriteId>> = {
  working: 'claude-face-working',
  'being-attacked': 'claude-face-attacked',
  fleeing: 'claude-face-fleeing',
  returning: 'claude-face-returning',
  'rate-limited': 'claude-face-rate-limited',
  frenzy: 'claude-face-frenzy',
}

/** One pip per level, lit up to the Claude's own. An empty slot keeps the height, unseen. */
function LevelPips({ level }: { readonly level: number }) {
  return (
    <div style={level === 0 ? hudStyles.claudePipsHidden : hudStyles.claudePips}>
      {Array.from({ length: CLAUDE_LEVELS }, (_, index) => (
        <span key={index} style={index < level ? hudStyles.claudePipLit : hudStyles.claudePip} />
      ))}
    </div>
  )
}

function Slot({ slot, look }: { readonly slot: ClaudeSlot; readonly look: HudLook }) {
  const empty = slot.kind === 'empty'
  return (
    <div style={hudStyles.claudeSlot}>
      <PixelIcon
        sprite={empty ? 'claude-face-empty' : FACE_SPRITES[slot.face]}
        style={
          empty
            ? { ...hudStyles.claudeFaceEmpty, ...look.emptyFace }
            : slot.frenzied
              ? hudStyles.claudeFaceFrenzied
              : hudStyles.claudeFace
        }
      />
      <LevelPips level={empty ? 0 : slot.level} />
    </div>
  )
}

/**
 * The Claudes as a row of face icons, like the wanted stars of an open-world crime game: the
 * expression shows the state, the pips under it the level. An empty slot is dimmed by the look.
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
    <div style={{ ...hudStyles.claudePanel, ...hudStyles.rowEnd, ...hudStyles.gapBelowFaces }}>
      {slots.map((slot, index) => (
        <Slot key={slot.kind === 'empty' ? `empty-${index}` : slot.id} slot={slot} look={look} />
      ))}
    </div>
  )
}
