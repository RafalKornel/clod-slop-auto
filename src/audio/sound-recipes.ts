import type { SoundId, SoundRecipe, Voice, Waveform } from './sound-recipe'

function voice(
  waveform: Waveform,
  startHz: number,
  endHz: number,
  offsetSeconds: number,
  durationSeconds: number,
  gain: number,
): Voice {
  return { waveform, startHz, endHz, offsetSeconds, durationSeconds, gain }
}

/**
 * Placeholder sounds, all original and synthesised from basic waveforms.
 * Frequent sounds (swish, smack, troll hit) are short and quiet; rare ones are fuller.
 */
export const SOUND_RECIPES: Readonly<Record<SoundId, SoundRecipe>> = {
  'whip-swish': {
    id: 'whip-swish',
    cooldownSeconds: 0.08,
    voices: [
      // A short rising whoosh as the lash starts. The crack comes with the tip (`whip-crack`).
      voice('noise', 900, 3200, 0, 0.14, 0.14),
    ],
  },
  'whip-crack': {
    id: 'whip-crack',
    cooldownSeconds: 0.05,
    voices: [
      // The tip breaking the sound barrier: a very short bright burst with a hard click.
      voice('noise', 9000, 2500, 0, 0.035, 0.34),
      voice('square', 2600, 500, 0, 0.018, 0.12),
      voice('noise', 3000, 1200, 0.02, 0.07, 0.08),
    ],
  },
  'whip-charged': {
    id: 'whip-charged',
    cooldownSeconds: 0.2,
    voices: [
      // A tight rising ping: the spin is ready.
      voice('triangle', 660, 990, 0, 0.09, 0.2),
      voice('sine', 1320, 1320, 0.07, 0.12, 0.12),
    ],
  },
  'whip-overcharged': {
    id: 'whip-overcharged',
    cooldownSeconds: 0.2,
    voices: [
      // A quick fanfare run: the long charge is ready.
      voice('square', 523, 523, 0, 0.06, 0.12),
      voice('square', 784, 784, 0.06, 0.06, 0.12),
      voice('square', 1047, 1047, 0.12, 0.1, 0.12),
      voice('triangle', 1568, 1568, 0.12, 0.25, 0.14),
    ],
  },
  'whip-spin': {
    id: 'whip-spin',
    cooldownSeconds: 0.2,
    voices: [
      // A heavy whoosh around the Maestro.
      voice('noise', 500, 2600, 0, 0.32, 0.24),
      voice('sawtooth', 110, 220, 0, 0.28, 0.05),
    ],
  },
  'whip-spin-long': {
    id: 'whip-spin-long',
    cooldownSeconds: 0.2,
    voices: [
      // A bigger, longer whoosh with a low growl and a boom at the start.
      voice('sine', 120, 45, 0, 0.3, 0.35),
      voice('noise', 400, 3200, 0, 0.55, 0.28),
      voice('square', 82, 165, 0, 0.5, 0.06),
    ],
  },
  'clod-smack': {
    id: 'clod-smack',
    // About 12 per second at most, well above the swing rate.
    cooldownSeconds: 0.08,
    voices: [
      voice('noise', 3500, 1800, 0, 0.04, 0.2),
      voice('square', 900, 350, 0, 0.05, 0.08),
      voice('sine', 1800, 1800, 0.01, 0.03, 0.05),
    ],
  },
  slack: {
    id: 'slack',
    cooldownSeconds: 0.3,
    voices: [voice('triangle', 330, 165, 0, 0.25, 0.25)],
  },
  'rate-limit': {
    id: 'rate-limit',
    cooldownSeconds: 0.3,
    voices: [
      voice('square', 220, 220, 0, 0.08, 0.15),
      voice('square', 220, 220, 0.12, 0.08, 0.15),
    ],
  },
  'clod-purchase': {
    id: 'clod-purchase',
    cooldownSeconds: 0.1,
    voices: [
      voice('triangle', 523, 523, 0, 0.08, 0.25),
      voice('triangle', 659, 659, 0.08, 0.08, 0.25),
      voice('triangle', 784, 784, 0.16, 0.16, 0.25),
    ],
  },
  'desk-purchase': {
    id: 'desk-purchase',
    cooldownSeconds: 0.1,
    voices: [
      // Clunk of furniture, then a cash-register ching.
      voice('triangle', 160, 70, 0, 0.12, 0.35),
      voice('noise', 900, 400, 0, 0.06, 0.25),
      voice('square', 1568, 1568, 0.12, 0.07, 0.12),
      voice('square', 2093, 2093, 0.18, 0.22, 0.12),
    ],
  },
  'clod-upgrade': {
    id: 'clod-upgrade',
    cooldownSeconds: 0.2,
    voices: [
      voice('triangle', 392, 392, 0, 0.08, 0.25),
      voice('triangle', 494, 494, 0.07, 0.08, 0.25),
      voice('triangle', 587, 587, 0.14, 0.08, 0.25),
      voice('triangle', 784, 784, 0.21, 0.08, 0.25),
      voice('triangle', 988, 988, 0.28, 0.25, 0.28),
    ],
  },
  'office-upgrade': {
    id: 'office-upgrade',
    cooldownSeconds: 0.5,
    voices: [
      voice('square', 262, 262, 0, 0.14, 0.16),
      voice('square', 330, 330, 0.14, 0.14, 0.16),
      voice('square', 392, 392, 0.28, 0.14, 0.16),
      voice('square', 523, 523, 0.42, 0.14, 0.16),
      // Final chord.
      voice('triangle', 523, 523, 0.56, 0.6, 0.28),
      voice('triangle', 659, 659, 0.56, 0.6, 0.22),
      voice('triangle', 784, 784, 0.56, 0.6, 0.22),
    ],
  },
  denied: {
    id: 'denied',
    cooldownSeconds: 0.15,
    voices: [voice('sawtooth', 160, 110, 0, 0.18, 0.2)],
  },
  'denied-blocked': {
    id: 'denied-blocked',
    cooldownSeconds: 0.15,
    voices: [
      voice('square', 300, 300, 0, 0.04, 0.12),
      voice('square', 300, 300, 0.08, 0.04, 0.12),
    ],
  },
  'troll-ping': {
    id: 'troll-ping',
    cooldownSeconds: 0.2,
    voices: [
      voice('sine', 1400, 1400, 0, 0.1, 0.2),
      voice('sine', 1050, 1050, 0.1, 0.15, 0.2),
    ],
  },
  'troll-hit': {
    id: 'troll-hit',
    cooldownSeconds: 0.1,
    voices: [
      // Dull thud plus a squeak.
      voice('triangle', 220, 90, 0, 0.1, 0.25),
      voice('sine', 700, 1500, 0.03, 0.08, 0.12),
    ],
  },
  'troll-defeat': {
    id: 'troll-defeat',
    cooldownSeconds: 0.2,
    voices: [
      // Comic pop, then a poof.
      voice('sine', 300, 1200, 0, 0.07, 0.3),
      voice('noise', 2500, 600, 0.06, 0.2, 0.25),
    ],
  },
  'troll-removed': {
    id: 'troll-removed',
    cooldownSeconds: 0.2,
    voices: [voice('sine', 1000, 300, 0, 0.2, 0.25)],
  },
  'dmca-arrived': {
    id: 'dmca-arrived',
    cooldownSeconds: 0.3,
    voices: [
      // Official rubber-stamp thud: a low body, a sharp impact, then a small clack.
      voice('triangle', 140, 70, 0, 0.12, 0.3),
      voice('noise', 1800, 900, 0, 0.05, 0.22),
      voice('square', 700, 700, 0.12, 0.04, 0.08),
    ],
  },
  'dmca-hit': {
    id: 'dmca-hit',
    cooldownSeconds: 0.1,
    voices: [
      // Low paper-like rustle, unlike the troll's squeak.
      voice('noise', 800, 400, 0, 0.09, 0.2),
    ],
  },
  'dmca-defeat': {
    id: 'dmca-defeat',
    cooldownSeconds: 0.2,
    voices: [
      // Descending buzzer, like a disallowed answer.
      voice('square', 300, 90, 0, 0.35, 0.16),
    ],
  },
  'dmca-removed': {
    id: 'dmca-removed',
    cooldownSeconds: 0.2,
    voices: [
      // Papers swept off a desk, fading out.
      voice('noise', 2000, 500, 0, 0.25, 0.14),
    ],
  },
  'dmca-repel': {
    id: 'dmca-repel',
    cooldownSeconds: 0.3,
    voices: [
      // Two stern low stamps on the player.
      voice('square', 260, 200, 0, 0.06, 0.12),
      voice('square', 260, 200, 0.1, 0.06, 0.12),
    ],
  },
  'frenzy-start': {
    id: 'frenzy-start',
    cooldownSeconds: 0.3,
    voices: [
      // A quick rising sawtooth glide, then a bright sparkle on top.
      voice('sawtooth', 330, 1100, 0, 0.16, 0.12),
      voice('triangle', 1568, 1568, 0.12, 0.12, 0.2),
    ],
  },
  'subagent-spawn': {
    id: 'subagent-spawn',
    // Many can spawn close together: at most about 7 pops a second.
    cooldownSeconds: 0.15,
    voices: [voice('sine', 420, 880, 0, 0.06, 0.1)],
  },
  milestone: {
    id: 'milestone',
    cooldownSeconds: 0.5,
    voices: [
      voice('square', 523, 523, 0, 0.12, 0.18),
      voice('square', 659, 659, 0.12, 0.12, 0.18),
      voice('square', 784, 784, 0.24, 0.12, 0.18),
      voice('square', 1047, 1047, 0.36, 0.3, 0.18),
    ],
  },
  'stage-start': {
    id: 'stage-start',
    cooldownSeconds: 1,
    voices: [
      voice('square', 523, 523, 0, 0.1, 0.14),
      voice('square', 659, 659, 0.1, 0.1, 0.14),
      voice('triangle', 784, 784, 0.2, 0.3, 0.22),
    ],
  },
  'stage-complete': {
    id: 'stage-complete',
    cooldownSeconds: 1,
    voices: [
      voice('square', 392, 392, 0, 0.15, 0.18),
      voice('square', 523, 523, 0.15, 0.15, 0.18),
      voice('square', 659, 659, 0.3, 0.15, 0.18),
      voice('square', 784, 784, 0.45, 0.15, 0.18),
      voice('triangle', 1047, 1047, 0.6, 0.5, 0.3),
    ],
  },
}
