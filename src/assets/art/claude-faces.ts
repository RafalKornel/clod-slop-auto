import type { PixelSprite } from '../pixel-sprite'
import { ART_PALETTE } from './art-palette'

// Claude faces: HUD icons, one expression per state, in the boxy orange style of art/clod.ts. A
// 16x16 head with a lit top face, a shaded right side and bottom lip and an Ink outline. The rate
// limited head turns grey, and the empty slot is a dim ghost of the outline.

/** The grey head of a rate limited Claude: the oranges swapped for neutrals. */
const ASLEEP_PALETTE = {
  ...ART_PALETTE,
  N: '#e6dde3',
  n: '#bdb2c2',
  R: '#857a8e',
  r: '#4f4757',
  j: '#46305f',
} as const

/** Calm: open eyes and a content smile. */
export const CLAUDE_FACE_WORKING: PixelSprite = {
  palette: ART_PALETTE,
  rows: [
    '................',
    '.OOOOOOOOOOOOOO.',
    'ONNNNNNNNNNNNNNO',
    'OnnnnnnnnnnnnnRO',
    'OnRRRRRRRRRRRRrO',
    'OnRRRRRRRRRRRRrO',
    'OnRFORRRRRRFORrO',
    'OnROORRRRRROORrO',
    'OnRRRRRRRRRRRRrO',
    'OnRRRRRRRRRRRRrO',
    'OnRRORRRRRRORRrO',
    'OnRRROOOOOORRRrO',
    'OnRRRRRRRRRRRRrO',
    'OnRRRRRRRRRRRRrO',
    'OrrrrrrrrrrrrrjO',
    '.OOOOOOOOOOOOOO.',
  ],
}

/** Under attack: angry brows and gritted teeth. */
export const CLAUDE_FACE_ATTACKED: PixelSprite = {
  palette: ART_PALETTE,
  rows: [
    '................',
    '.OOOOOOOOOOOOOO.',
    'ONNNNNNNNNNNNNNO',
    'OnnnnnnnnnnnnnRO',
    'OnRRRRRRRRRRRRrO',
    'OnROORRRRRROORrO',
    'OnRRROORROORRRrO',
    'OnRFORRRRRRFORrO',
    'OnROORRRRRROORrO',
    'OnRRRRRRRRRRRRrO',
    'OnRROOOOOOOORRrO',
    'OnRROFOFFOFORRrO',
    'OnRROOOOOOOORRrO',
    'OnRRRRRRRRRRRRrO',
    'OrrrrrrrrrrrrrjO',
    '.OOOOOOOOOOOOOO.',
  ],
}

/** Fleeing: wide eyes, an open mouth and a drop of sweat. */
export const CLAUDE_FACE_FLEEING: PixelSprite = {
  palette: ART_PALETTE,
  rows: [
    '................',
    '.OOOOOOOOOOOOOO.',
    'ONNNNNNNNNNNNNNO',
    'OnnnnnnnnnnnnnRO',
    'OnRRRRRRRRRRRArO',
    'OnROOORRRROOOarO',
    'OnOFFFORROFFFOrO',
    'OnOFOFORROFOFOrO',
    'OnOFFFORROFFFOrO',
    'OnROOORRRROOORrO',
    'OnRRRROOOORRRRrO',
    'OnRRROjjjjORRRrO',
    'OnRRROjMMjORRRrO',
    'OnRRRROOOORRRRrO',
    'OrrrrrrrrrrrrrjO',
    '.OOOOOOOOOOOOOO.',
  ],
}

/** Walking back: worried brows, a sideways glance and a wavy mouth. */
export const CLAUDE_FACE_RETURNING: PixelSprite = {
  palette: ART_PALETTE,
  rows: [
    '................',
    '.OOOOOOOOOOOOOO.',
    'ONNNNNNNNNNNNNNO',
    'OnnnnnnnnnnnnnRO',
    'OnRRRRRRRRRRRRrO',
    'OnRRROORROORRRrO',
    'OnROORRRRRROORrO',
    'OnRFFRRRRRRFFRrO',
    'OnRFORRRRRRFORrO',
    'OnRRRRRRRRRRRRrO',
    'OnRRRRRRRRRRRRrO',
    'OnRRROORROORRRrO',
    'OnRRORROORRORRrO',
    'OnRRRRRRRRRRRRrO',
    'OrrrrrrrrrrrrrjO',
    '.OOOOOOOOOOOOOO.',
  ],
}

/** Rate limited: a grey head, shut eyes and a Z. */
export const CLAUDE_FACE_RATE_LIMITED: PixelSprite = {
  palette: ASLEEP_PALETTE,
  rows: [
    '................',
    '.OOOOOOOOOOOOOO.',
    'ONNNNNNNNNNNNNNO',
    'OnnnnnnnnnnnnnRO',
    'OnRRRRRRRRFFFFrO',
    'OnRRRRRRRRRRFRrO',
    'OnRRRRRRRRRFRRrO',
    'OnRRRRRRRRFFFFrO',
    'OnOOOORRRROOOOrO',
    'OnRRRRRRRRRRRRrO',
    'OnRRRRRRRRRRRRrO',
    'OnRRRROOOORRRRrO',
    'OnRRRRRRRRRRRRrO',
    'OnRRRRRRRRRRRRrO',
    'OrrrrrrrrrrrrrjO',
    '.OOOOOOOOOOOOOO.',
  ],
}

/** Frenzy: gold star eyes and a huge grin. */
export const CLAUDE_FACE_FRENZY: PixelSprite = {
  palette: ART_PALETTE,
  rows: [
    '................',
    '.OOOOOOOOOOOOOO.',
    'ONNNNNNNNNNNNNNO',
    'OnnnnnnnnnnnnnRO',
    'OnRRRRRRRRRRRRrO',
    'OnRRyRRRRRRyRRrO',
    'OnRyyyRRRRyyyRrO',
    'OnyyOyyRRyyOyyrO',
    'OnRyyyRRRRyyyRrO',
    'OnRyRyRRRRyRyRrO',
    'OnROOOOOOOOOORrO',
    'OnROFFFFFFFFORrO',
    'OnRROjMMMMjORRrO',
    'OnRRROOOOOORRRrO',
    'OrrrrrrrrrrrrrjO',
    '.OOOOOOOOOOOOOO.',
  ],
}

/** A slot with no Claude yet. */
export const CLAUDE_FACE_EMPTY: PixelSprite = {
  palette: ART_PALETTE,
  rows: [
    '................',
    '.cccccccccccccc.',
    'czzzzzzzzzzzzzzc',
    'czzzzzzzzzzzzzzc',
    'czzzzzzzzzzzzzzc',
    'czzzzzzzzzzzzzzc',
    'czzcczzzzzzcczzc',
    'czzcczzzzzzcczzc',
    'czzzzzzzzzzzzzzc',
    'czzzzzzzzzzzzzzc',
    'czzzzzzzzzzzzzzc',
    'czzzzcccccczzzzc',
    'czzzzzzzzzzzzzzc',
    'czzzzzzzzzzzzzzc',
    'czzzzzzzzzzzzzzc',
    '.cccccccccccccc.',
  ],
}
