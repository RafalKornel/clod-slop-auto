import type { SoundRecipe, Voice } from './sound-recipe'
import type { SoundOutput } from './sound-output'

/** `engine` passes `() => new AudioContext()`. */
export type AudioContextFactory = () => AudioContext

const SILENCE = 0.0001

function createNoiseBuffer(context: AudioContext): AudioBuffer {
  const length = context.sampleRate
  const buffer = context.createBuffer(1, length, context.sampleRate)
  const data = buffer.getChannelData(0)
  // Deterministic LCG so the noise sounds the same every run.
  let seed = 12345
  for (let i = 0; i < length; i += 1) {
    seed = (seed * 1664525 + 1013904223) % 4294967296
    data[i] = seed / 2147483648 - 1
  }
  return buffer
}

function scheduleVoice(
  context: AudioContext,
  noise: AudioBuffer,
  voice: Voice,
  volume: number,
  start: number,
): void {
  const begin = start + voice.offsetSeconds
  const end = begin + voice.durationSeconds
  const envelope = context.createGain()
  // Exponential ramps cannot start or end at 0, so keep both ends above the floor.
  envelope.gain.setValueAtTime(Math.max(voice.gain * volume, SILENCE), begin)
  envelope.gain.exponentialRampToValueAtTime(SILENCE, end)
  envelope.connect(context.destination)

  if (voice.waveform === 'noise') {
    const source = context.createBufferSource()
    source.buffer = noise
    source.loop = true
    const filter = context.createBiquadFilter()
    filter.type = 'bandpass'
    filter.frequency.setValueAtTime(voice.startHz, begin)
    filter.frequency.exponentialRampToValueAtTime(voice.endHz, end)
    source.connect(filter)
    filter.connect(envelope)
    source.onended = () => {
      source.disconnect()
      filter.disconnect()
      envelope.disconnect()
    }
    source.start(begin)
    source.stop(end)
    return
  }
  const oscillator = context.createOscillator()
  oscillator.type = voice.waveform
  oscillator.frequency.setValueAtTime(voice.startHz, begin)
  oscillator.frequency.exponentialRampToValueAtTime(voice.endHz, end)
  oscillator.connect(envelope)
  oscillator.onended = () => {
    oscillator.disconnect()
    envelope.disconnect()
  }
  oscillator.start(begin)
  oscillator.stop(end)
}

/**
 * Web Audio adapter. The context is created lazily on `unlock`, which must run
 * inside a user gesture. Until the context is running, `play` drops sounds.
 * Not unit-tested (needs a browser); the logic around it is.
 */
export function createWebAudioOutput(createContext: AudioContextFactory): SoundOutput {
  let context: AudioContext | null = null
  let noise: AudioBuffer | null = null

  return {
    unlock() {
      if (context === null) {
        context = createContext()
        noise = createNoiseBuffer(context)
      }
      if (context.state === 'suspended') void context.resume()
    },
    play(recipe: SoundRecipe, volume: number) {
      if (context === null || noise === null || context.state !== 'running') return
      for (const voice of recipe.voices) {
        scheduleVoice(context, noise, voice, volume, context.currentTime)
      }
    },
  }
}
