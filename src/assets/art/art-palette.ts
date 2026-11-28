/**
 * The shared palette of the "Vice sunset" art style (see docs/art/STYLE_GUIDE.md).
 * Every 32x32 sprite in `assets/art` uses these keys; a file may add a few of its own with
 * `{ ...ART_PALETTE, x: '#......' }`, but should reuse these first. `.` is always transparent.
 */
export const ART_PALETTE = {
  // Ink: outlines and the darkest shadows. Never pure black.
  O: '#1a1023',
  o: '#2e1f3e',
  // Dusk purples: shadows, night, sofas, rugs.
  q: '#46305f',
  Q: '#6b4c8f',
  v: '#9a7cc4',
  // Sunset pinks: neon, accents, cushions, sky.
  m: '#b3367a',
  M: '#e0559a',
  p: '#f58cbc',
  P: '#ffc4dc',
  // Sunset oranges and sun yellow.
  r: '#c2452f',
  R: '#f0744a',
  n: '#ff9f6e',
  N: '#ffcf9e',
  y: '#ffd35c',
  Y: '#fff0b0',
  // Ocean teal and aqua: pools, tiles, appliances, accents.
  t: '#1d5f6b',
  T: '#2b9aa0',
  a: '#57d0c6',
  A: '#aaf0e2',
  // Sky blues and denim.
  b: '#2f4680',
  B: '#4f72bd',
  s: '#86aee6',
  // Wood: floors, decks, tables, rattan.
  w: '#3d2219',
  W: '#64382a',
  h: '#8f5638',
  H: '#b87a4c',
  k: '#d9a670',
  // Plants and palms.
  g: '#1c4634',
  G: '#2f7a4c',
  l: '#59ad5e',
  L: '#a3dc7a',
  // Neutrals: walls, linen, metal, concrete.
  c: '#4f4757',
  C: '#857a8e',
  e: '#bdb2c2',
  E: '#e6dde3',
  F: '#fbf6ef',
  // Skin, light to dark.
  S: '#f3c6a0',
  i: '#d99a6c',
  I: '#a8653e',
  j: '#6e3b26',
  // Shadow overlay for floors under furniture (semi-transparent ink).
  z: '#1a102366',
} as const
