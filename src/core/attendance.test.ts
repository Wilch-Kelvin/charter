import { describe, expect, it } from 'vitest'
import { initialRegister, recentStatuses, registerTarget, sessionsFor, summarise, toEntries } from './attendance'
import { player, session } from './fixtures'

const sessions = [
  session({ id: 's3', date: '2026-12-10', attendance: [{ player_id: 'p1', status: 'late' }] }),
  session({ id: 's1', date: '2026-12-01', attendance: [{ player_id: 'p1', status: 'present' }] }),
  session({ id: 's2', date: '2026-12-05', attendance: [{ player_id: 'p1', status: 'absent' }, { player_id: 'p2', status: 'present' }] }),
  session({ id: 'planned', date: '2026-12-20', status: 'planned', attendance: [{ player_id: 'p1', status: 'absent' }] }),
  session({ id: 'gone', date: '2026-12-11', deleted_at: '2026-12-12', attendance: [{ player_id: 'p1', status: 'absent' }] }),
]

describe('attendance', () => {
  it('counts late as attended and ignores planned and deleted sessions', () => {
    expect(summarise(sessions, 'p1')).toEqual({ recorded: 3, present: 1, late: 1, absent: 1, rate: 67 })
  })

  it('does not count sessions from before a player joined against them', () => {
    expect(summarise(sessions, 'p2')).toEqual({ recorded: 1, present: 1, late: 0, absent: 0, rate: 100 })
  })

  it('has no rate when nothing is recorded', () => {
    expect(summarise(sessions, 'new').rate).toBeNull()
  })

  it('returns the most recent statuses by date, oldest first', () => {
    // Storage order is s3, s1, s2; the dots must follow the calendar.
    expect(recentStatuses(sessions, 'p1')).toEqual(['present', 'absent', 'late'])
    expect(recentStatuses(sessions, 'p1', 2)).toEqual(['absent', 'late'])
  })

  it("records the quick register into today's planned session only", () => {
    const list = [
      session({ id: 'next-week', date: '2026-12-25', status: 'planned' }),
      session({ id: 'today', date: '2026-12-18', status: 'planned' }),
    ]
    expect(registerTarget(list, '2026-12-18')?.id).toBe('today')
    expect(registerTarget(list, '2026-12-19')).toBeNull()
  })

  it('starts everyone present but keeps statuses already taken', () => {
    const reg = initialRegister([player({ id: 'p1' }), player({ id: 'p2' })], [{ player_id: 'p2', status: 'late' }])
    expect(reg).toEqual({ p1: 'present', p2: 'late' })
    expect(toEntries(reg)).toEqual([{ player_id: 'p1', status: 'present' }, { player_id: 'p2', status: 'late' }])
  })

  it('sorts planned soonest first and done newest first', () => {
    expect(sessionsFor(sessions, 'done').map((s) => s.id)).toEqual(['s3', 's2', 's1'])
    expect(sessionsFor(sessions, 'planned').map((s) => s.id)).toEqual(['planned'])
  })
})
