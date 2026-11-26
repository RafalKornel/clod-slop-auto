import type { PixelSprite } from './pixel-sprite'
import type { SpriteId } from './sprite-ids'

/** All sprites are 12x12 placeholder pixel grids. `.` is transparent. */
const PLAYER_PALETTE = {
  H: '#e8b98a',
  E: '#3a2418',
  K: '#7a2020',
  B: '#1c1c24',
  P: '#2d3550',
}

const CLOD_PALETTE = {
  O: '#f08a24',
  D: '#a85010',
  K: '#201008',
  W: '#ffffff',
  G: '#9a9a9a',
  C: '#5ec8ff',
}

const TROLL_PALETTE = {
  U: '#6a3fa0',
  F: '#2a2a32',
  W: '#9dff9d',
  M: '#ff5e5e',
}

export const SPRITE_DATA: Readonly<Record<SpriteId, PixelSprite>> = {
  'player-down': {
    palette: PLAYER_PALETTE,
    rows: [
      '...HHHHHH...',
      '..HHHHHHHH..',
      '..HEEHHEEH..',
      '..HHHHHHHH..',
      '..HHKKKKHH..',
      '...HHHHHH...',
      '..BBBBBBBB..',
      '.HBBBBBBBBH.',
      '.HBBBBBBBBH.',
      '..BBBBBBBB..',
      '..PPP..PPP..',
      '..PPP..PPP..',
    ],
  },
  'player-up': {
    palette: PLAYER_PALETTE,
    rows: [
      '...HHHHHH...',
      '..HHHHHHHH..',
      '..HHHHHHHH..',
      '..HHHHHHHH..',
      '..HHHHHHHH..',
      '...HHHHHH...',
      '..BBBBBBBB..',
      '.HBBBBBBBBH.',
      '.HBBBBBBBBH.',
      '..BBBBBBBB..',
      '..PPP..PPP..',
      '..PPP..PPP..',
    ],
  },
  /** Faces right. Mirror it for left. */
  'player-side': {
    palette: PLAYER_PALETTE,
    rows: [
      '...HHHHHH...',
      '..HHHHHHHH..',
      '..HHHHHEEH..',
      '..HHHHHHHH..',
      '..HHHHHHKH..',
      '...HHHHHH...',
      '...BBBBBB...',
      '...BBBBBBH..',
      '...BBBBBBH..',
      '...BBBBBB...',
      '...PPPPPP...',
      '...PPP.PPP..',
    ],
  },
  'clod-working': {
    palette: CLOD_PALETTE,
    rows: [
      '............',
      '..OOOOOOOO..',
      '.OOOOOOOOOO.',
      '.OOKOOOOKOO.',
      '.OOOOOOOOOO.',
      '.OOOOKKOOOO.',
      '.OOOOOOOOOO.',
      '.OOOOOOOOOO.',
      '..OOOOOOOO..',
      '..OO....OO..',
      '..DD....DD..',
      '............',
    ],
  },
  'clod-slacking': {
    palette: CLOD_PALETTE,
    rows: [
      '............',
      '..OOOOOOOO..',
      '.OOOOOOOOOO.',
      '.OKKOOOOKKO.',
      '.OOOOOOOOOO.',
      '.OOOOOOOOOO.',
      '.OOOOOOOOOO.',
      '.OOOOOOOOOO.',
      '..OOOOOOOO..',
      '..OO....OO..',
      '..DD....DD..',
      '............',
    ],
  },
  'clod-rate-limited': {
    palette: CLOD_PALETTE,
    rows: [
      '.........C..',
      '..GGGGGGGGC.',
      '.GGGGGGGGGG.',
      '.GGKGGGGKGG.',
      '.GGGGGGGGGG.',
      '.GGGKKKKGGG.',
      '.GGGGGGGGGG.',
      '.GGGGGGGGGG.',
      '..GGGGGGGG..',
      '..GG....GG..',
      '..KK....KK..',
      '............',
    ],
  },
  troll: {
    palette: TROLL_PALETTE,
    rows: [
      '...UUUUUU...',
      '..UUUUUUUU..',
      '.UUFFFFFFUU.',
      '.UUFWFFWFUU.',
      '.UUFFFFFFUU.',
      '.UUFFMMFFUU.',
      '..UUUUUUUU..',
      '.UUUUUUUUUU.',
      '.UUUUUUUUUU.',
      '.UUUUUUUUUU.',
      '..UUU..UUU..',
      '..UUU..UUU..',
    ],
  },
}
