export type SoundId =
  | 'whip-swish'
  | 'whip-crack'
  | 'whip-charged'
  | 'whip-overcharged'
  | 'whip-spin'
  | 'whip-spin-long'
  | 'clod-smack'
  | 'slack'
  | 'rate-limit'
  | 'clod-purchase'
  | 'desk-purchase'
  | 'clod-upgrade'
  | 'office-upgrade'
  | 'denied'
  | 'denied-blocked'
  | 'troll-ping'
  | 'troll-hit'
  | 'troll-defeat'
  | 'troll-removed'
  | 'dmca-arrived'
  | 'dmca-hit'
  | 'dmca-defeat'
  | 'dmca-removed'
  | 'dmca-repel'
  | 'frenzy-start'
  | 'subagent-spawn'
  | 'milestone'
  | 'stage-start'
  | 'stage-complete'

export type Waveform = 'sine' | 'square' | 'triangle' | 'sawtooth' | 'noise'

/** One synthesised note or noise burst. Frequencies glide exponentially from start to end. */
export type Voice = {
  readonly waveform: Waveform
  readonly startHz: number
  readonly endHz: number
  readonly offsetSeconds: number
  readonly durationSeconds: number
  readonly gain: number
}

export type SoundRecipe = {
  readonly id: SoundId
  readonly voices: readonly Voice[]
  /** Minimum time between two plays of this sound, so bursts of events stay readable. */
  readonly cooldownSeconds: number
}
