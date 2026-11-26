/** Rough width of bold monospace text in world units. */
export function textWidth(text: string, size: number): number {
  return text.length * size * 0.62
}
