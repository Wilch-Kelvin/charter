/**
 * Backup files and the attendance report.
 *
 * The backup format is the one v2.0 already wrote, so old backups restore:
 *   { version, exported_at, data: { charter_players: [...], ... } }
 * The keys inside `data` are the localStorage keys.
 */
import { z } from 'zod'
import { live } from './collections'
import { byDayAsc } from './dates'
import { fullName } from './players'
import {
  DrillsSchema,
  MatchesSchema,
  PlayersSchema,
  SessionsSchema,
  SettingsSchema,
  type Dataset,
} from './schema'

/** localStorage keys. Part of the persisted contract: never rename. */
export const STORAGE_KEYS = {
  players: 'charter_players',
  sessions: 'charter_sessions',
  matches: 'charter_matches',
  customDrills: 'charter_custom_drills',
  settings: 'charter_settings',
  onboarded: 'charter_onboarded',
} as const satisfies Record<keyof Dataset, string>

export const BACKUP_VERSION = '3.0'

const OnboardedSchema = z.union([z.boolean(), z.literal('true'), z.literal('false')])
  .transform((v) => v === true || v === 'true')
  .catch(false)

/** Normalise raw stored values (already JSON-parsed) into a Dataset. */
export function datasetFromRaw(raw: Partial<Record<keyof Dataset, unknown>>): Dataset {
  return {
    players: PlayersSchema.parse(raw.players),
    sessions: SessionsSchema.parse(raw.sessions),
    matches: MatchesSchema.parse(raw.matches),
    customDrills: DrillsSchema.parse(raw.customDrills),
    settings: SettingsSchema.parse(raw.settings ?? {}),
    onboarded: OnboardedSchema.parse(raw.onboarded),
  }
}

export interface BackupFile {
  version: string
  exported_at: string
  data: Record<(typeof STORAGE_KEYS)[keyof typeof STORAGE_KEYS], unknown>
}

export function createBackup(data: Dataset, exportedAt: string): BackupFile {
  return {
    version: BACKUP_VERSION,
    exported_at: exportedAt,
    data: {
      [STORAGE_KEYS.players]: data.players,
      [STORAGE_KEYS.sessions]: data.sessions,
      [STORAGE_KEYS.matches]: data.matches,
      [STORAGE_KEYS.customDrills]: data.customDrills,
      [STORAGE_KEYS.settings]: data.settings,
      [STORAGE_KEYS.onboarded]: data.onboarded,
    },
  }
}

const BackupEnvelope = z.object({
  data: z.record(z.string(), z.unknown()),
})

/** Older versions sometimes saved values as JSON strings inside the backup. */
function unwrap(value: unknown): unknown {
  if (typeof value !== 'string') return value
  try {
    return JSON.parse(value) as unknown
  } catch {
    return value
  }
}

export type ParseResult =
  | { ok: true; data: Dataset }
  | { ok: false; error: string }

/** Read a backup file's text. Never throws. */
export function parseBackup(text: string): ParseResult {
  let json: unknown
  try {
    json = JSON.parse(text)
  } catch {
    return { ok: false, error: 'That file is not valid JSON.' }
  }
  const envelope = BackupEnvelope.safeParse(json)
  if (!envelope.success) return { ok: false, error: 'That file is not a Charter backup.' }
  const d = envelope.data.data
  const has = Object.values(STORAGE_KEYS).some((k) => k in d)
  if (!has) return { ok: false, error: 'That backup has no Charter data in it.' }
  const data = datasetFromRaw({
    players: unwrap(d[STORAGE_KEYS.players]),
    sessions: unwrap(d[STORAGE_KEYS.sessions]),
    matches: unwrap(d[STORAGE_KEYS.matches]),
    customDrills: unwrap(d[STORAGE_KEYS.customDrills]),
    settings: unwrap(d[STORAGE_KEYS.settings]),
    // A backup always comes from a set-up device.
    onboarded: true,
  })
  return { ok: true, data }
}

/** One line for the "replace your data?" confirmation. */
export function describeDataset(data: Dataset): string {
  const n = (count: number, one: string, many: string) => `${count} ${count === 1 ? one : many}`
  return [
    n(live(data.players).length, 'player', 'players'),
    n(live(data.sessions).length, 'session', 'sessions'),
    n(live(data.matches).length, 'match', 'matches'),
  ].join(', ')
}

export function backupFileName(teamName: string, day: string): string {
  const team = teamName.trim().toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '') || 'charter'
  return `charter-backup-${team}-${day}.json`
}

/** Plain-text register history, one block per completed session. */
export function attendanceReport(data: Dataset, generatedOn: string): string {
  const lines = [`ATTENDANCE REPORT - ${data.settings.team_name || 'My Team'}`, `Generated: ${generatedOn}`, '']
  const done = live(data.sessions).filter((s) => s.status === 'done').sort(byDayAsc)
  if (!done.length) return [...lines, 'No completed sessions yet.', ''].join('\n')
  for (const s of done) {
    lines.push(`${s.date} - ${s.theme || 'Session'}`)
    for (const a of s.attendance) {
      const p = data.players.find((pl) => pl.id === a.player_id)
      if (p) lines.push(`  ${fullName(p)}: ${a.status}`)
    }
    lines.push('')
  }
  return lines.join('\n')
}
