import { describe, expect, it } from 'vitest'
import { formatAmount } from './format-amount'

describe('formatAmount', () => {
  it('shows whole numbers below 1000 as they are', () => {
    expect(formatAmount(0)).toBe('0')
    expect(formatAmount(7)).toBe('7')
    expect(formatAmount(999)).toBe('999')
  })

  it('floors fractions', () => {
    expect(formatAmount(123.9)).toBe('123')
    expect(formatAmount(999.9)).toBe('999')
  })

  it('keeps three significant digits with K, M, B and T', () => {
    expect(formatAmount(1250)).toBe('1.25K')
    expect(formatAmount(12400)).toBe('12.4K')
    expect(formatAmount(124000)).toBe('124K')
    expect(formatAmount(1_000_000)).toBe('1M')
    expect(formatAmount(3_100_000_000)).toBe('3.1B')
    expect(formatAmount(1_200_000_000_000)).toBe('1.2T')
  })

  it('removes trailing zeros', () => {
    expect(formatAmount(1000)).toBe('1K')
    expect(formatAmount(1200)).toBe('1.2K')
    expect(formatAmount(12000)).toBe('12K')
    expect(formatAmount(100_000)).toBe('100K')
  })

  it('moves to the next unit when rounding reaches 1000', () => {
    expect(formatAmount(999_999)).toBe('1M')
    expect(formatAmount(999_500)).toBe('1M')
    expect(formatAmount(999_499)).toBe('999K')
    expect(formatAmount(999_999_999_999)).toBe('1T')
  })

  it('keeps growing the T unit past 999T', () => {
    expect(formatAmount(1_000_000_000_000_000)).toBe('1000T')
    expect(formatAmount(2_500_000_000_000_000)).toBe('2500T')
  })

  it('shows a minus sign for negative amounts', () => {
    expect(formatAmount(-1250)).toBe('-1.25K')
    expect(formatAmount(-5)).toBe('-5')
  })
})
