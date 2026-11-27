/** Token counter label: whole tokens, never negative, like `1234 T`. */
export function tokenCounterLabel(tokens: number): string {
  return `${Math.max(0, Math.floor(tokens))} T`
}
