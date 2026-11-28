import type { Door, WallLine } from './house'

/** The pieces of `wall` left after cutting out every door gap that lies on its line, in order. */
export function wallSegments(wall: WallLine, doors: readonly Door[]): readonly WallLine[] {
  const gaps = doors
    .filter(
      (door) =>
        door.axis === wall.axis && door.at === wall.at && door.to > wall.from && door.from < wall.to,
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
