/** Narrowing of untrusted JSON. Every reader throws a `DecodeError` naming the bad field. */
export class DecodeError extends Error {}

export type Fields = Readonly<Record<string, unknown>>

export function isObject(value: unknown): value is Fields {
  return typeof value === 'object' && value !== null && !Array.isArray(value)
}

export function objectField(fields: Fields, key: string): Fields {
  const value = fields[key]
  if (!isObject(value)) throw new DecodeError(`"${key}" must be an object`)
  return value
}

export function stringField(fields: Fields, key: string): string {
  const value = fields[key]
  if (typeof value !== 'string' || value === '') throw new DecodeError(`"${key}" must be a non-empty string`)
  return value
}

export function numberField(fields: Fields, key: string, min: number, max: number): number {
  const value = fields[key]
  if (typeof value !== 'number' || !Number.isFinite(value) || value < min || value > max) {
    throw new DecodeError(`"${key}" must be a number from ${min} to ${max}`)
  }
  return value
}

export function integerField(fields: Fields, key: string, min: number, max: number): number {
  const value = numberField(fields, key, min, max)
  if (!Number.isInteger(value)) throw new DecodeError(`"${key}" must be a whole number`)
  return value
}

/** Reads `key` with `read`, or gives `fallback` when it is left out. */
export function optionalField<T>(fields: Fields, key: string, fallback: T, read: () => T): T {
  return Object.hasOwn(fields, key) ? read() : fallback
}

export function booleanField(fields: Fields, key: string): boolean {
  const value = fields[key]
  if (typeof value !== 'boolean') throw new DecodeError(`"${key}" must be true or false`)
  return value
}

export function choiceField<const T extends string>(fields: Fields, key: string, choices: readonly T[]): T {
  const value = fields[key]
  const found = choices.find((choice) => choice === value)
  if (found === undefined) throw new DecodeError(`"${key}" must be one of: ${choices.join(', ')}`)
  return found
}

export function idField<Prefix extends string>(fields: Fields, key: string, prefix: Prefix): `${Prefix}-${number}` {
  const value = stringField(fields, key)
  const isId = (candidate: string): candidate is `${Prefix}-${number}` =>
    candidate.startsWith(`${prefix}-`) && /^\d+$/.test(candidate.slice(prefix.length + 1))
  if (!isId(value)) throw new DecodeError(`"${key}" must be an id like ${prefix}-1`)
  return value
}
