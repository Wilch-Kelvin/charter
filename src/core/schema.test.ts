import { describe, expect, it } from 'vitest'
import { MatchSchema, PlayersSchema, SettingsSchema } from './schema'

describe('schema normalisation', () => {
  it('fills defaults for records saved by older versions', () => {
    const [p] = PlayersSchema.parse([{ id: 'p1', first_name: 'Mia', last_name: 'Garcia', number: 11 }])
    expect(p).toMatchObject({ id: 'p1', number: '11', position: 'MID', status: 'active', medical_notes: '' })
  })

  it('drops broken rows instead of losing the whole list', () => {
    const players = PlayersSchema.parse([{ id: 'ok', first_name: 'A' }, { first_name: 'no id' }, 'junk', null])
    expect(players.map((p) => p.id)).toEqual(['ok'])
  })

  it('treats a non-array as an empty list', () => {
    expect(PlayersSchema.parse(undefined)).toEqual([])
    expect(PlayersSchema.parse({ not: 'a list' })).toEqual([])
  })

  it('coerces scores and falls back on bad enums', () => {
    const m = MatchSchema.parse({ id: 'm1', our_score: '2', their_score: -1, competition: 'derby', home_away: 'neutral' })
    expect(m).toMatchObject({ our_score: 2, their_score: 0, competition: 'league', home_away: 'home', goals: [] })
  })

  it('defaults settings and keeps the legacy sport field', () => {
    expect(SettingsSchema.parse({})).toMatchObject({ team_name: '', age_group: 'U10', season_start: '' })
    expect(SettingsSchema.parse({ sport: 'Soccer' }).sport).toBe('Soccer')
  })
})
