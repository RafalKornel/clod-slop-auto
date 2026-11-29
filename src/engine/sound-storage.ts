/** localStorage key: the sound setting, kept between visits in one browser. */
const STORAGE_KEY = 'port-studio.sound'

/** The part of `Storage` used here. */
export type SoundStore = Pick<Storage, 'getItem' | 'setItem'>

/** Sound is on unless it was saved off. A first visit or an unknown value is on. */
export function parseSoundOn(stored: string | null): boolean {
  return stored !== 'off'
}

export function readSoundOn(store: () => SoundStore): boolean {
  try {
    return parseSoundOn(store().getItem(STORAGE_KEY))
  } catch {
    // Storage can be blocked. Sound then starts on.
    return true
  }
}

export function writeSoundOn(store: () => SoundStore, on: boolean): void {
  try {
    store().setItem(STORAGE_KEY, on ? 'on' : 'off')
  } catch {
    // Storage can be blocked. The setting then lasts until reload.
  }
}
