import type { PixelSprite } from './pixel-sprite'

/** Outline, hoodie (base, light, shade), skin and its shade, eyes, mouth, phone and clothes. */
const TROLL_PALETTE = {
  O: '#1b1026',
  U: '#7a47b8',
  L: '#a06fe0',
  S: '#4f2c80',
  G: '#6fbf4a',
  g: '#3f7f35',
  Y: '#fff36b',
  K: '#15151b',
  M: '#3a0d14',
  W: '#ffffff',
  H: '#e8e8f0',
  P: '#33364a',
  C: '#5ec8ff',
}

/** 24x24: a grinning green troll in a pointed hoodie, holding a lit phone. */
export const TROLL_SPRITE_DATA: PixelSprite = {
  palette: TROLL_PALETTE,
  rows: [
    '...........OO...........',
    '.........OOLUOO.........',
    '.......OOLLUUUUOO.......',
    '......OLLUUUUUUUSO......',
    '.....OLUUOOOOOOUUSO.....',
    '....OLUOOGGGGGGOOUSO....',
    '....OLUOGGGGGGGGOUSO....',
    '...OLUOGOOGGGGOOGOUSO...',
    '...OLUOGYYOGGOYYGOUSO...',
    '...OLUOGYKGGGGKYGOUSO...',
    '...OLUOgGGGggGGGgOUSO...',
    '...OLUOMWMWMMWMWMOUSO...',
    '....OUOgMMMMMMMMgOSO....',
    '....OLUOgMWMMWMgOUSO....',
    '...OLLUUOOggggOOUUSSO...',
    '..OLUUSUUUOOOOUUUSOOOOO.',
    '.OLUUSUUUHUUUUHUUUOCCCO.',
    '.OLUSOUUUHUUUUHUUUOCWCO.',
    '.OGGOOUUUUUUUUUUUUOCCCGO',
    '.OggOOUUSSSSSSSSUUGGKGgO',
    '..OO.OSSSSSSSSSSSSOOOOO.',
    '.....OPPPPOOOOPPPPO.....',
    '....OHHHHHO..OHHHHHO....',
    '....OOOOOOO..OOOOOOO....',
  ],
}

/** The huge (level 4) troll: the same grid with a dark red hoodie and two horns. */
export const HUGE_TROLL_SPRITE_DATA: PixelSprite = {
  palette: { ...TROLL_PALETTE, U: '#a8323a', L: '#d9575a', S: '#6b1a28' },
  rows: [
    '..OO.......OO.......OO..',
    '..OWO....OOLUOO....OWO..',
    '..OWWO.OOLLUUUUOO.OWWO..',
    ...TROLL_SPRITE_DATA.rows.slice(3),
  ],
}
