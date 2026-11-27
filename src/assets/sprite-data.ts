import { CLOD_PALETTE } from './clod-palette'
import { DMCA_AGENT_SPRITE_DATA } from './dmca-agent-sprite-data'
import type { PixelSprite } from './pixel-sprite'
import type { SpriteId } from './sprite-ids'

import { SUBAGENT_SPRITE_DATA } from './subagent-sprite-data'

/** Placeholder pixel grids, 12x12 apart from the subagents. `.` is transparent. */
const PLAYER_PALETTE = {
  H: '#e8b98a',
  E: '#3a2418',
  K: '#7a2020',
  B: '#1c1c24',
  P: '#2d3550',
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
  ...DMCA_AGENT_SPRITE_DATA,
  ...SUBAGENT_SPRITE_DATA,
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
