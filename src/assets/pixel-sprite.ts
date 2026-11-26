/** Character that marks a transparent pixel in a sprite grid. */
export const TRANSPARENT = '.'

/** A sprite drawn as text rows. Each character is a pixel; see `palette`. */
export type PixelSprite = {
  readonly rows: readonly string[]
  /** Maps a character to a CSS color. `TRANSPARENT` must not appear here. */
  readonly palette: Readonly<Record<string, string>>
}

/** A horizontal strip of same-colored pixels. Units are sprite pixels. */
export type PixelRun = {
  readonly x: number
  readonly y: number
  readonly width: number
  readonly color: string
}

export type SpriteSize = {
  readonly width: number
  readonly height: number
}

export function spriteSize(sprite: PixelSprite): SpriteSize {
  const first = sprite.rows[0]
  return { width: first === undefined ? 0 : first.length, height: sprite.rows.length }
}

/**
 * Converts the grid to horizontal runs, merging neighbours of the same color.
 * Throws on ragged rows or characters missing from the palette: those are
 * mistakes in our own sprite data, not runtime conditions.
 */
export function spriteRuns(sprite: PixelSprite): readonly PixelRun[] {
  const { width } = spriteSize(sprite)
  const runs: PixelRun[] = []
  sprite.rows.forEach((row, y) => {
    if (row.length !== width) {
      throw new Error(`Sprite row ${y} has width ${row.length}, expected ${width}`)
    }
    let start = 0
    while (start < width) {
      const char = row.charAt(start)
      let end = start + 1
      while (end < width && row.charAt(end) === char) end += 1
      if (char !== TRANSPARENT) {
        const color = sprite.palette[char]
        if (color === undefined) {
          throw new Error(`Sprite row ${y} uses unknown palette key '${char}'`)
        }
        runs.push({ x: start, y, width: end - start, color })
      }
      start = end
    }
  })
  return runs
}
