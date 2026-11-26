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

/** Placeholder sounds, all original and synthesised from basic waveforms. */
export const SOUND_RECIPES: Readonly<Record<SoundId, SoundRecipe>> = {
  'whip-crack': {
    id: 'whip-crack',
    cooldownSeconds: 0.05,
    voices: [
      voice('noise', 6000, 3000, 0, 0.09, 0.5),
      voice('sawtooth', 1200, 200, 0, 0.12, 0.25),
    ],
  },
  coin: {
    id: 'coin',
    cooldownSeconds: 0.04,
    voices: [
      voice('square', 988, 988, 0, 0.06, 0.15),
      voice('square', 1319, 1319, 0.06, 0.12, 0.15),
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
  purchase: {
    id: 'purchase',
    cooldownSeconds: 0.1,
    voices: [
      voice('triangle', 523, 523, 0, 0.08, 0.25),
      voice('triangle', 659, 659, 0.08, 0.08, 0.25),
      voice('triangle', 784, 784, 0.16, 0.16, 0.25),
    ],
  },
  denied: {
    id: 'denied',
    cooldownSeconds: 0.15,
    voices: [voice('sawtooth', 160, 110, 0, 0.18, 0.2)],
  },
  'troll-ping': {
    id: 'troll-ping',
    cooldownSeconds: 0.2,
    voices: [
      voice('sine', 1400, 1400, 0, 0.1, 0.2),
      voice('sine', 1050, 1050, 0.1, 0.15, 0.2),
    ],
  },
  'troll-removed': {
    id: 'troll-removed',
    cooldownSeconds: 0.2,
    voices: [voice('sine', 1000, 300, 0, 0.2, 0.25)],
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
