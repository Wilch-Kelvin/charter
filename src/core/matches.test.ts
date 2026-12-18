import { describe, expect, it } from 'vitest'
import { match } from './fixtures'
import { countFor, playerMatches, playerTotals, resultOf, seasonRecord, setCount, toggleAppearance, unassignedGoals } from './matches'

describe('matches', () => {
  const matches = [
    match({ id: 'm1', date: '2026-11-01', our_score: 3, their_score: 1, appearances: [{ player_id: 'p1', played: 'started' }], goals: [{ player_id: 'p1' }, { player_id: 'p1' }, { player_id: 'p2' }], assists: [{ player_id: 'p2' }] }),
    match({ id: 'm2', date: '2026-11-08', our_score: 1, their_score: 1, appearances: [{ player_id: 'p1', played: 'sub' }] }),
    match({ id: 'm3', date: '2026-11-15', our_score: 0, their_score: 2, appearances: [{ player_id: 'p1', played: 'dnp' }] }),
    match({ id: 'gone', our_score: 9, their_score: 0, deleted_at: '2026-11-20' }),
  ]

  it('works out results and the season record, skipping deleted matches', () => {
    expect(matches.slice(0, 3).map(resultOf)).toEqual(['W', 'D', 'L'])
    expect(seasonRecord(matches)).toEqual({ played: 3, won: 1, drawn: 1, lost: 1, goalsFor: 4, goalsAgainst: 4 })
  })

  it('totals a player across matches, counting every goal', () => {
    expect(playerTotals(matches, 'p1')).toEqual({ appearances: 2, starts: 1, goals: 2, assists: 0 })
    expect(playerTotals(matches, 'p2')).toEqual({ appearances: 0, starts: 0, goals: 1, assists: 1 })
  })

  it("lists a player's matches newest first, including goals without an appearance", () => {
    expect(playerMatches(matches, 'p1').map((m) => m.id)).toEqual(['m3', 'm2', 'm1'])
    expect(playerMatches(matches, 'p2').map((m) => m.id)).toEqual(['m1'])
  })

  it('sets a goal count up and down, keeping minutes and other players', () => {
    const events = [{ player_id: 'p1', minute: 12 }, { player_id: 'p2' }]
    const three = setCount(events, 'p1', 3)
    expect(countFor(three, 'p1')).toBe(3)
    expect(three).toContainEqual({ player_id: 'p1', minute: 12 })
    expect(countFor(three, 'p2')).toBe(1)
    expect(countFor(setCount(three, 'p1', 0), 'p1')).toBe(0)
    expect(countFor(setCount(events, 'p1', -2), 'p1')).toBe(0)
  })

  it('toggles starter and sub like a radio button that can be cleared', () => {
    const started = toggleAppearance([], 'p1', 'started')
    expect(started).toEqual([{ player_id: 'p1', played: 'started' }])
    expect(toggleAppearance(started, 'p1', 'sub')).toEqual([{ player_id: 'p1', played: 'sub' }])
    expect(toggleAppearance(started, 'p1', 'started')).toEqual([])
  })

  it('reports goals not yet credited to a player', () => {
    expect(unassignedGoals({ our_score: 3, goals: [{ player_id: 'p1' }] })).toBe(2)
    expect(unassignedGoals({ our_score: 1, goals: [{ player_id: 'p1' }, { player_id: 'p2' }] })).toBe(0)
  })
})
