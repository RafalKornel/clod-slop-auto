import type { PixelSprite } from './pixel-sprite'
import type { SpriteId } from './sprite-ids'

/** Navy hat and suit, amber hat band and tie, and a sheet of paper. */
const DMCA_AGENT_PALETTE = {
  N: '#14213d',
  B: '#27487a',
  A: '#ffb000',
  S: '#e8b98a',
  K: '#07070a',
  W: '#f0f0f0',
  P: '#fff4cc',
  Q: '#8a6a1c',
}

export const DMCA_AGENT_SPRITE_DATA: Readonly<Record<Extract<SpriteId, 'dmca-agent'>, PixelSprite>> = {
  /** 12x12: a fedora, dark glasses and a suit, holding a paper. Faces right. Mirror it for left. */
  'dmca-agent': {
    palette: DMCA_AGENT_PALETTE,
    rows: [
      '....NNNN....',
      '...NNNNNN...',
      '...AAAAAA...',
      '.NNNNNNNNNN.',
      '...KKKSKK...',
      '...SSSSSS...',
      '..BBWAWBB...',
      '.BBBBABPPPP.',
      '.BBBBABPQQP.',
      '.SBBBBSPPPP.',
      '...BB..BB...',
      '...NN..NN...',
    ],
  },
}
