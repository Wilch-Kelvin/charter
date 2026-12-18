/** Test builders. Only imported by *.test.ts files. */
import { MatchSchema, PlayerSchema, SessionSchema, type Match, type Player, type Session } from './schema'

export const player = (overrides: Partial<Player> & { id: string }): Player =>
  PlayerSchema.parse({ first_name: 'Test', last_name: overrides.id, ...overrides })

export const session = (overrides: Partial<Session> & { id: string }): Session =>
  SessionSchema.parse({ date: '2026-12-01', status: 'done', ...overrides })

export const match = (overrides: Partial<Match> & { id: string }): Match =>
  MatchSchema.parse({ date: '2026-12-01', opponent: 'Eastside FC', ...overrides })
