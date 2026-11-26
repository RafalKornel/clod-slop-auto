export type Vec2 = {
  readonly x: number
  readonly y: number
}

export const ZERO: Vec2 = { x: 0, y: 0 }

export function add(a: Vec2, b: Vec2): Vec2 {
  return { x: a.x + b.x, y: a.y + b.y }
}

export function subtract(a: Vec2, b: Vec2): Vec2 {
  return { x: a.x - b.x, y: a.y - b.y }
}

export function scale(vector: Vec2, factor: number): Vec2 {
  return { x: vector.x * factor, y: vector.y * factor }
}

export function length(vector: Vec2): number {
  return Math.hypot(vector.x, vector.y)
}

export function distance(a: Vec2, b: Vec2): number {
  return length(subtract(a, b))
}

/** Unit vector in the same direction. The zero vector stays zero. */
export function normalize(vector: Vec2): Vec2 {
  const size = length(vector)
  return size === 0 ? ZERO : scale(vector, 1 / size)
}
