import type { PixelRun, SpriteId } from '../assets'
import { PixelIcon } from './PixelIcon'
import {
  HURT_COLOR,
  FRENZY_BLUE_SWAP,
  FRENZY_PINK_SWAP,
  RUNNING_SWAP,
  UNFILLED_SWAP,
  UNPAINTED_SWAP,
  NEAREST_BORDER,
  firstFilledRow,
  isHeadBorder,
} from './claude-fill'
import type { ColorSwap } from './claude-fill'
import type { ClaudeFace, ClaudeSlot } from './claude-panel-model'
import { hudStyles } from './hud-styles'

const FACE_SPRITES: Readonly<Record<ClaudeFace, SpriteId>> = {
  working: 'claude-face-working',
  'being-attacked': 'claude-face-attacked',
  fleeing: 'claude-face-fleeing',
  returning: 'claude-face-returning',
  'rate-limited': 'claude-face-rate-limited',
  frenzy: 'claude-face-frenzy',
}

/** A face with `filled` colours from row `top` down, and the `unfilled` ones above it. */
function fillColors(filled: ColorSwap, top: number, unfilled: ColorSwap = UNFILLED_SWAP) {
  return ({ y, color }: PixelRun) => (y >= top ? filled : unfilled)[color] ?? color
}

/** The same colours, with the border highlighted on the nearest Claude. */
function withBorder(nearest: boolean, colorOf: (run: PixelRun) => string) {
  return (run: PixelRun) => (nearest && isHeadBorder(run) ? NEAREST_BORDER : colorOf(run))
}

type TakenSlot = Extract<ClaudeSlot, { kind: 'claude' }>

/** The face in the colours of its tone. */
function TonedFace({ slot }: { readonly slot: TakenSlot }) {
  const sprite = FACE_SPRITES[slot.face]
  const top = firstFilledRow(slot.motivation)
  switch (slot.tone) {
    case 'regular':
      return (
        <PixelIcon
          sprite={sprite}
          style={hudStyles.claudeFace}
          colorOf={withBorder(slot.nearest, fillColors({}, top))}
        />
      )
    case 'running':
      return (
        <PixelIcon
          sprite={sprite}
          style={hudStyles.claudeFace}
          colorOf={withBorder(slot.nearest, ({ color }) => RUNNING_SWAP[color] ?? color)}
        />
      )
    case 'frenzy':
      return (
        <div style={hudStyles.claudeFrenzy}>
          <PixelIcon
            sprite={sprite}
            style={hudStyles.claudeFace}
            colorOf={withBorder(slot.nearest, fillColors(FRENZY_PINK_SWAP, top))}
          />
          <PixelIcon
            sprite={sprite}
            style={hudStyles.claudeFrenzyOverlay}
            colorOf={withBorder(slot.nearest, fillColors(FRENZY_BLUE_SWAP, top, UNPAINTED_SWAP))}
          />
        </div>
      )
  }
}

/**
 * A Claude's face as its motivation bar, filled from the bottom up. A running Claude is grey all
 * over. A frenzied one glows and shifts colour: a blue copy fades in and out over the pink one.
 * An attacked one is reddened, more strongly just after a hit. The nearest Claude's border is
 * yellow.
 */
export function ClaudeIcon({ slot }: { readonly slot: TakenSlot }) {
  return (
    <div style={hudStyles.claudeIcon}>
      <TonedFace slot={slot} />
      {/* Always there, so its opacity can ease in and out. The border keeps its colour. */}
      <PixelIcon
        sprite={FACE_SPRITES[slot.face]}
        style={{ ...hudStyles.claudeHurtOverlay, opacity: slot.hurt }}
        colorOf={(run) => (isHeadBorder(run) ? 'none' : HURT_COLOR)}
      />
    </div>
  )
}
