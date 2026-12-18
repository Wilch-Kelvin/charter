import { live } from './collections'
import { byDayAsc, byDayDesc } from './dates'
import type { AttendanceEntry, AttendanceStatus, Player, Session } from './schema'

/** A player's register entry in a session, if one was taken for them. */
export function statusIn(session: Session, playerId: string): AttendanceStatus | undefined {
  return session.attendance.find((a) => a.player_id === playerId)?.status
}

/** Completed sessions with a register entry for this player, oldest first. */
export function recordedSessions(sessions: readonly Session[], playerId: string): Session[] {
  return live(sessions)
    .filter((s) => s.status === 'done' && statusIn(s, playerId) !== undefined)
    .sort(byDayAsc)
}

export interface AttendanceSummary {
  /** Sessions with a register entry for the player. */
  recorded: number
  present: number
  late: number
  absent: number
  /** Share of recorded sessions attended (present or late), 0–100, or null with nothing recorded. */
  rate: number | null
}

/**
 * Attendance for one player. Late counts as attended: the player trained.
 * Sessions from before the player joined have no entry and are not counted
 * against them.
 */
export function summarise(sessions: readonly Session[], playerId: string): AttendanceSummary {
  const statuses = recordedSessions(sessions, playerId).map((s) => statusIn(s, playerId))
  const present = statuses.filter((s) => s === 'present').length
  const late = statuses.filter((s) => s === 'late').length
  const absent = statuses.filter((s) => s === 'absent').length
  const recorded = statuses.length
  return {
    recorded,
    present,
    late,
    absent,
    rate: recorded ? Math.round(((present + late) / recorded) * 100) : null,
  }
}

/** The player's last `n` recorded statuses, oldest first (for the roster dots). */
export function recentStatuses(sessions: readonly Session[], playerId: string, n = 5): AttendanceStatus[] {
  return recordedSessions(sessions, playerId)
    .slice(-n)
    .flatMap((s) => statusIn(s, playerId) ?? [])
}

/** Start a register with everyone present, keeping any statuses already taken. */
export function initialRegister(players: readonly Player[], existing: readonly AttendanceEntry[] = []): Record<string, AttendanceStatus> {
  return Object.fromEntries(
    players.map((p) => [p.id, existing.find((a) => a.player_id === p.id)?.status ?? 'present']),
  )
}

export function toEntries(register: Readonly<Record<string, AttendanceStatus>>): AttendanceEntry[] {
  return Object.entries(register).map(([player_id, status]) => ({ player_id, status }))
}

export function countStatus(register: Readonly<Record<string, AttendanceStatus>>, status: AttendanceStatus): number {
  return Object.values(register).filter((s) => s === status).length
}

/**
 * Which session the quick "Take Register" button records into: today's
 * planned session if there is one. Null means "create a session for today".
 *
 * The old code picked the first planned session in storage order on or after
 * today (often next week's), and when there was none it showed "Saved" while
 * throwing the register away.
 */
export function registerTarget(sessions: readonly Session[], today: string): Session | null {
  return live(sessions).find((s) => s.status === 'planned' && s.date === today) ?? null
}

/** Sessions for a list tab: upcoming soonest first, completed newest first. */
export function sessionsFor(sessions: readonly Session[], status: Session['status']): Session[] {
  return live(sessions)
    .filter((s) => s.status === status)
    .sort(status === 'planned' ? byDayAsc : byDayDesc)
}
