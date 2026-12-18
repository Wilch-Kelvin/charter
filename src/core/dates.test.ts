import { describe, expect, it } from 'vitest'
import { addDays, formatDay, localToday, parseDay, toLocalDay } from './dates'

describe('dates', () => {
  it('uses the local calendar day, not the UTC one', () => {
    // 11pm local on Dec 18: toISOString() would already say Dec 19 west of UTC.
    const lateEvening = new Date(2026, 11, 18, 23, 30)
    expect(localToday(lateEvening)).toBe('2026-12-18')
  })

  it('parses YYYY-MM-DD as that local day', () => {
    const d = parseDay('2026-03-08')
    expect(d && toLocalDay(d)).toBe('2026-03-08')
  })

  it('rejects malformed and impossible days', () => {
    expect(parseDay('')).toBeNull()
    expect(parseDay('2026-02-30')).toBeNull()
    expect(parseDay('12/20/2026')).toBeNull()
  })

  it('adds days across month, year and DST boundaries', () => {
    expect(addDays('2026-12-30', 3)).toBe('2027-01-02')
    expect(addDays('2026-03-07', 2)).toBe('2026-03-09')
    expect(addDays('2026-03-01', -1)).toBe('2026-02-28')
  })

  it('formats a day for display and blanks a missing one', () => {
    expect(formatDay('2026-12-20')).toBe('Sun, Dec 20')
    expect(formatDay('2026-12-20', true)).toBe('Dec 20, 2026')
    expect(formatDay('')).toBe('')
  })
})
