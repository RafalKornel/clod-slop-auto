/** Placeholder colors and drawing sizes (world units). Tuning for looks only. */
export const COLORS = {
  wall: '#2b2b36',
  floor: '#6e7a8a',
  floorGrid: '#657080',
  desk: '#8a5a32',
  deskEdge: '#5e3b1e',
  monitor: '#1a1f2a',
  monitorGlow: '#5ec8ff',
  shadow: 'rgba(0, 0, 0, 0.25)',
  whip: '#ffe14d',
  barBack: '#1a1a1a',
  barHigh: '#4cd964',
  barMid: '#ffcc33',
  barLow: '#ff4d4d',
  text: '#ffffff',
  troll: '#9dff9d',
} as const

export const LOOK = {
  tile: 32,
  /** Extra wall shown around the floor. */
  wallMargin: 32,
  clodSize: 36,
  /** Sprite height as a multiple of a body radius times two. */
  bodySpriteFactor: 1.6,
  barWidth: 28,
  barHeight: 4,
  barGap: 4,
  labelSize: 10,
  whipWidth: 3,
  bobHeight: 1.5,
  bobHertz: 6,
} as const
