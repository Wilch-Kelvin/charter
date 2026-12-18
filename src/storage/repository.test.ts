import { describe, expect, it, vi } from 'vitest'
import { EMPTY_PLAYER } from '../core/players'
import { createRepository, type KeyValueStorage } from './repository'

function memoryStorage(seed: Record<string, string> = {}): KeyValueStorage & { map: Map<string, string> } {
  const map = new Map(Object.entries(seed))
  return {
    map,
    getItem: (k) => map.get(k) ?? null,
    setItem: (k, v) => void map.set(k, v),
    removeItem: (k) => void map.delete(k),
  }
}

function setup(seed?: Record<string, string>) {
  const storage = memoryStorage(seed)
  let n = 0
  const repo = createRepository({ storage, newId: () => `id${++n}`, now: () => '2026-12-18T10:00:00.000Z' })
  return { storage, repo }
}

describe('repository', () => {
  it('loads existing v2 data and survives corrupt keys', () => {
    const { repo } = setup({
      charter_players: JSON.stringify([{ id: 'p1', first_name: 'Mia', last_name: 'Garcia' }]),
      charter_sessions: '{not json',
      charter_onboarded: 'true',
    })
    const data = repo.getSnapshot()
    expect(data.players.map((p) => p.id)).toEqual(['p1'])
    expect(data.sessions).toEqual([])
    expect(data.onboarded).toBe(true)
  })

  it('saves a new player, persists it and notifies subscribers', () => {
    const { repo, storage } = setup()
    const listener = vi.fn()
    repo.subscribe(listener)
    const p = repo.addPlayer({ ...EMPTY_PLAYER, first_name: 'Noah', last_name: 'Williams' })
    expect(p).toMatchObject({ id: 'id1', created_at: '2026-12-18T10:00:00.000Z' })
    expect(JSON.parse(storage.map.get('charter_players') ?? '[]')).toHaveLength(1)
    expect(listener).toHaveBeenCalledTimes(1)
  })

  it('gives React a new snapshot only when something changes', () => {
    const { repo } = setup()
    const before = repo.getSnapshot()
    expect(repo.getSnapshot()).toBe(before)
    repo.saveSettings({ ...before.settings, team_name: 'Riverside FC' })
    const after = repo.getSnapshot()
    expect(after).not.toBe(before)
    expect(after.players).toBe(before.players)
  })

  it('writes only the keys that changed', () => {
    const { repo, storage } = setup()
    const setItem = vi.spyOn(storage, 'setItem')
    repo.addMatch({ date: '2026-12-18', opponent: 'Eastside', home_away: 'home', competition: 'league', our_score: 1, their_score: 0, appearances: [], goals: [], assists: [], match_notes: '' })
    expect(setItem.mock.calls.map(([key]) => key)).toEqual(['charter_matches'])
  })

  it('soft-deletes a player so old registers still name them', () => {
    const { repo } = setup()
    const p = repo.addPlayer({ ...EMPTY_PLAYER, first_name: 'Zoe', last_name: 'Anderson' })
    repo.removePlayer(p.id)
    expect(repo.getSnapshot().players[0]?.deleted_at).toBe('2026-12-18T10:00:00.000Z')
  })

  it('clears every Charter key', () => {
    const { repo, storage } = setup({ charter_onboarded: 'true', other_app: 'keep' })
    repo.clearAll()
    expect([...storage.map.keys()]).toEqual(['other_app'])
    expect(repo.getSnapshot().onboarded).toBe(false)
  })

  it('reports a failed write instead of throwing', () => {
    const storage = memoryStorage()
    storage.setItem = () => { throw new Error('QuotaExceededError') }
    const onWriteError = vi.fn()
    const repo = createRepository({ storage, onWriteError })
    repo.completeOnboarding()
    expect(onWriteError).toHaveBeenCalledOnce()
    expect(repo.getSnapshot().onboarded).toBe(true)
  })
})
