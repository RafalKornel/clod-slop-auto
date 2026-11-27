/**
 * The value for `level` from a per-level list: index 0 is level 1, a level below 1 uses the first
 * value and a level above the list uses the last one.
 */
export function valueAtLevel(values: readonly [number, ...number[]], level: number): number {
  // `level` is clamped into the list, so the fallback only satisfies the type checker.
  return values[Math.max(1, Math.min(level, values.length)) - 1] ?? values[0]
}
