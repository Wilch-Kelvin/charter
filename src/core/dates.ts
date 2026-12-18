/**
 * Calendar-day helpers. A training or match date is a local wall-clock day
 * ("Saturday the 20th"), not an instant in time.
 *
 * Why not `new Date().toISOString().split('T')[0]`? toISOString is UTC, so
 * for a US coach after about 5pm Pacific it already returns *tomorrow*. And
 * `new Date('2026-12-20')` parses as UTC midnight, which shows as the 19th
 * west of London. Everything here builds dates from local parts instead.
 */

const pad = (n: number): string => String(n).padStart(2, '0')

/** Format a Date as its local `YYYY-MM-DD`. */
export function toLocalDay(date: Date): string {
  return `${date.getFullYear()}-${pad(date.getMonth() + 1)}-${pad(date.getDate())}`
}

/** Today as a local `YYYY-MM-DD`. Pass `now` in tests. */
export function localToday(now: Date = new Date()): string {
  return toLocalDay(now)
}

/** Parse `YYYY-MM-DD` as local noon (noon keeps it clear of DST edges). Null if invalid. */
export function parseDay(day: string): Date | null {
  const m = /^(\d{4})-(\d{2})-(\d{2})$/.exec(day)
  if (!m) return null
  const [, y, mo, d] = m
  const date = new Date(Number(y), Number(mo) - 1, Number(d), 12)
  return date.getMonth() === Number(mo) - 1 ? date : null
}

/** Shift a `YYYY-MM-DD` by whole days. */
export function addDays(day: string, days: number): string {
  const date = parseDay(day)
  if (!date) return day
  date.setDate(date.getDate() + days)
  return toLocalDay(date)
}

/** "Sat, Dec 20" (or with the year when `withYear`). Empty for a missing day. */
export function formatDay(day: string, withYear = false): string {
  const date = parseDay(day)
  if (!date) return ''
  return date.toLocaleDateString('en-US', withYear
    ? { month: 'short', day: 'numeric', year: 'numeric' }
    : { weekday: 'short', month: 'short', day: 'numeric' })
}

/** Sort helper: newest day first. */
export const byDayDesc = (a: { date: string }, b: { date: string }): number => b.date.localeCompare(a.date)
/** Sort helper: oldest day first. */
export const byDayAsc = (a: { date: string }, b: { date: string }): number => a.date.localeCompare(b.date)
