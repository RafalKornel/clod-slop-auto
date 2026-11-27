import { CLOD_PALETTE } from './clod-palette'
import type { PixelSprite } from './pixel-sprite'
import type { SpriteId } from './sprite-ids'

/** Lighter body for the smallest one. */
const HAIKU_PALETTE = { ...CLOD_PALETTE, O: '#ffb35c', D: '#c8701c' }

/** The Clod colors plus crown gold, cape purple and shading. */
const FABLE_PALETTE = {
  ...CLOD_PALETTE,
  L: '#ffb866',
  S: '#d06c16',
  H: '#ff6a4d',
  Y: '#ffd83d',
  Z: '#b8860b',
  R: '#e0263c',
  P: '#6a2fb0',
  V: '#451c78',
}

/**
 * Subagents of the Clod family, growing in size and detail. Opus has no sprite here: it uses the
 * seated Clod's `clod-working`.
 */
export const SUBAGENT_SPRITE_DATA: Readonly<
  Record<Extract<SpriteId, `subagent-${string}`>, PixelSprite>
> = {
  /** 8x8: a body, two eyes and feet. */
  'subagent-haiku': {
    palette: HAIKU_PALETTE,
    rows: [
      '........',
      '..OOOO..',
      '.OOOOOO.',
      '.OKOOKO.',
      '.OOOOOO.',
      '.OOOOOO.',
      '..O..O..',
      '..D..D..',
    ],
  },
  /** 11x11: adds a mouth and a blue headset with a microphone. */
  'subagent-sonnet': {
    palette: CLOD_PALETTE,
    rows: [
      '...CCCCC...',
      '..COOOOOC..',
      '.COOOOOOOC.',
      'CCOKOOOKOCC',
      'CCOOOOOOOCC',
      '.OCOKKKOOO.',
      '.OOCCOOOOO.',
      '..OOOOOOO..',
      '..OO...OO..',
      '..DD...DD..',
      '...........',
    ],
  },
  /** 24x24: finer grid with shading, a jewelled crown, a cape and a gold chain. */
  'subagent-fable': {
    palette: FABLE_PALETTE,
    rows: [
      '...........YY...........',
      '.....YY....YY....YY.....',
      '.....YYY..YYYY..YYY.....',
      '.....YYYYYYRRYYYYYY.....',
      '.....YCYYYYRRYYYYCY.....',
      '.....ZZZZZZZZZZZZZZ.....',
      '....LLLLLLLLLLLLOOOO....',
      '...LLLOOOOOOOOOOOOOOS...',
      '...LLOOOOOOOOOOOOOOOS...',
      '...LOOWKOOOOOOOOWKOOS...',
      '...LOOKKOOOOOOOOKKOOS...',
      '..PLOOKKOOOOOOOOKKOOSP..',
      '..PLOHHOOKOOOOKOOHHOSP..',
      '.PPLOOOOOOKKKKOOOOOOSPP.',
      '.PPLOOOOOOOOOOOOOOOOSPP.',
      '.PPYYOOOOOOOOOOOOOOYYPP.',
      'PPPSOYYYYOOOOOOYYYYOSPPP',
      'PPPSOOOOYYYCCYYYOOOOSPPP',
      'PVPSSOOOOOOCCOOOOOOSSPVP',
      'PVPPSSSSSSSSSSSSSSSSPPVP',
      'PVVP.OOS........OOS.PVVP',
      'PVV..OOS........OOS..VVP',
      'VV..DDDD........DDDD..VV',
      '........................',
    ],
  },
}
