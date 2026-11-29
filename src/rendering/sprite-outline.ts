import type { PixelRun, SpriteImage } from '../assets'

/** Offsets of the 8 neighbours of a pixel. */
const NEIGHBOURS = [
  [-1, -1],
  [0, -1],
  [1, -1],
  [-1, 0],
  [1, 0],
  [-1, 1],
  [0, 1],
  [1, 1],
] as const

/** The sprite's opaque pixels as a grid, `true` where a run covers the pixel. */
function opaqueGrid(image: SpriteImage): (x: number, y: number) => boolean {
  const { width, height } = image.size
  const grid = new Uint8Array(width * height)
  for (const run of image.runs) {
    for (let x = run.x; x < run.x + run.width; x += 1) grid[run.y * width + x] = 1
  }
  return (x, y) => x >= 0 && y >= 0 && x < width && y < height && grid[y * width + x] === 1
}

/**
 * The one-pixel ring just outside a sprite's opaque pixels, as an image one pixel larger on every
 * side (so the ring fits in the image). Only the ring is opaque, so drawing it never covers the
 * sprite itself. Built once per sprite image.
 */
function buildOutlineImage(image: SpriteImage): SpriteImage {
  const isOpaque = opaqueGrid(image)
  const width = image.size.width + 2
  const height = image.size.height + 2
  const runs: PixelRun[] = []
  for (let y = 0; y < height; y += 1) {
    let start = -1
    for (let x = 0; x <= width; x += 1) {
      // Pixel (x, y) of the outline image is pixel (x - 1, y - 1) of the sprite.
      const sx = x - 1
      const sy = y - 1
      const ring =
        x < width &&
        !isOpaque(sx, sy) &&
        NEIGHBOURS.some(([dx, dy]) => isOpaque(sx + dx, sy + dy))
      if (ring && start === -1) start = x
      if (!ring && start !== -1) {
        // The colour is not used: the outline is drawn as a silhouette in the caller's colour.
        runs.push({ x: start, y, width: x - start, color: '#000000' })
        start = -1
      }
    }
  }
  return { size: { width, height }, runs }
}

const outlines = new WeakMap<SpriteImage, SpriteImage>()

/** The outline image of a sprite image, built on first use and reused after that. */
export function spriteOutlineImage(image: SpriteImage): SpriteImage {
  const cached = outlines.get(image)
  if (cached !== undefined) return cached
  const built = buildOutlineImage(image)
  outlines.set(image, built)
  return built
}
