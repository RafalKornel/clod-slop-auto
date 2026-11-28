import type { Opening, WallLine } from './house'

/** The pieces of `wall` left after cutting out every opening that lies on its line, in order. */
export function wallSegments(wall: WallLine, openings: readonly Opening[]): readonly WallLine[] {
  const gaps = openings
    .filter(
      (opening) =>
        opening.axis === wall.axis && opening.at === wall.at && opening.to > wall.from && opening.from < wall.to,
    )
    .toSorted((a, b) => a.from - b.from)
  const segments: WallLine[] = []
  let start = wall.from
  for (const gap of gaps) {
    if (gap.from > start) segments.push({ ...wall, from: start, to: gap.from })
    start = Math.max(start, gap.to)
  }
  if (wall.to > start) segments.push({ ...wall, from: start, to: wall.to })
  return segments
}
