import { live } from './collections'
import { byDayDesc } from './dates'
import type { Appearance, AppearanceKind, Match, MatchEvent } from './schema'

export type Result = 'W' | 'D' | 'L'

export function resultOf(m: Pick<Match, 'our_score' | 'their_score'>): Result {
  if (m.our_score > m.their_score) return 'W'
  if (m.our_score < m.their_score) return 'L'
  return 'D'
}

export interface SeasonRecord {
  played: number
  won: number
  drawn: number
  lost: number
  goalsFor: number
  goalsAgainst: number
}

export function seasonRecord(matches: readonly Match[]): SeasonRecord {
  const list = live(matches)
  const results = list.map(resultOf)
  return {
    played: list.length,
    won: results.filter((r) => r === 'W').length,
    drawn: results.filter((r) => r === 'D').length,
    lost: results.filter((r) => r === 'L').length,
    goalsFor: list.reduce((sum, m) => sum + m.our_score, 0),
    goalsAgainst: list.reduce((sum, m) => sum + m.their_score, 0),
  }
}

export const matchesNewestFirst = (matches: readonly Match[]): Match[] => live(matches).sort(byDayDesc)

export const countFor = (events: readonly MatchEvent[], playerId: string): number =>
  events.filter((e) => e.player_id === playerId).length

/** Set how many goals (or assists) a player has, keeping everyone else's entries. */
export function setCount(events: readonly MatchEvent[], playerId: string, n: number): MatchEvent[] {
  const mine = events.filter((e) => e.player_id === playerId)
  const others = events.filter((e) => e.player_id !== playerId)
  const target = Math.max(0, Math.floor(n))
  // Keep existing entries (and their minutes) first, then pad or trim.
  const kept = mine.slice(0, target)
  const added = Array.from({ length: Math.max(0, target - kept.length) }, (): MatchEvent => ({ player_id: playerId }))
  return [...others, ...kept, ...added]
}

export function appearanceOf(m: Pick<Match, 'appearances'>, playerId: string): AppearanceKind | undefined {
  return m.appearances.find((a) => a.player_id === playerId)?.played
}

/** Tap a starter/sub toggle: choose it, switch to it, or tap again to clear. */
export function toggleAppearance(appearances: readonly Appearance[], playerId: string, kind: AppearanceKind): Appearance[] {
  const current = appearances.find((a) => a.player_id === playerId)
  if (!current) return [...appearances, { player_id: playerId, played: kind }]
  if (current.played === kind) return appearances.filter((a) => a.player_id !== playerId)
  return appearances.map((a) => (a.player_id === playerId ? { ...a, played: kind } : a))
}

export const playedIn = (m: Match, playerId: string): boolean => {
  const kind = appearanceOf(m, playerId)
  return kind !== undefined && kind !== 'dnp'
}

export interface PlayerMatchTotals {
  appearances: number
  starts: number
  goals: number
  assists: number
}

export function playerTotals(matches: readonly Match[], playerId: string): PlayerMatchTotals {
  const list = live(matches)
  return {
    appearances: list.filter((m) => playedIn(m, playerId)).length,
    starts: list.filter((m) => appearanceOf(m, playerId) === 'started').length,
    goals: list.reduce((sum, m) => sum + countFor(m.goals, playerId), 0),
    assists: list.reduce((sum, m) => sum + countFor(m.assists, playerId), 0),
  }
}

/** Matches where the player appeared or got on the scoresheet, newest first. */
export function playerMatches(matches: readonly Match[], playerId: string): Match[] {
  return matchesNewestFirst(matches).filter(
    (m) => appearanceOf(m, playerId) !== undefined || countFor(m.goals, playerId) > 0 || countFor(m.assists, playerId) > 0,
  )
}

/** Goals logged against the scoreline, for a gentle "2 of 3 goals logged" hint. */
export function unassignedGoals(m: Pick<Match, 'our_score' | 'goals'>): number {
  return Math.max(0, m.our_score - m.goals.length)
}

export const isValidMatch = (m: Pick<Match, 'opponent' | 'date'>): boolean =>
  m.opponent.trim().length > 0 && m.date.length > 0
