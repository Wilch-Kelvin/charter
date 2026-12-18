/**
 * Charter's persisted data contract.
 *
 * Why Zod: everything in localStorage and every imported backup is untrusted
 * input (older app versions, hand-edited files, half-written saves). Each
 * schema both *validates* and *normalises*: a missing or malformed optional
 * field falls back to a safe default instead of crashing a screen.
 *
 * Rules (see Data Principles in the wiki):
 * - Field names are snake_case because that is what v1/v2 already saved.
 *   Never rename or drop a field; only add optional ones.
 * - Deleting sets `deleted_at` (soft delete), so history that points at a
 *   player, session or match never dangles.
 * - Dates without a time (`date`, `dob`, season dates) are local wall-clock
 *   `YYYY-MM-DD` strings, never Date objects.
 */
import { z } from 'zod'

const text = z.string().catch('')
const optionalText = z.string().optional().catch(undefined)
/** Local calendar day, `YYYY-MM-DD`, or '' when not set. */
const day = z.string().regex(/^\d{4}-\d{2}-\d{2}$/).or(z.literal('')).catch('')
const count = z.coerce.number().int().min(0).catch(0)
/** ISO instant of a soft delete; absent while the record is live. */
const deletedAt = z.string().optional().catch(undefined)

// ── Enums ────────────────────────────────────────────────────────────────

export const POSITIONS = ['GK', 'DEF', 'MID', 'FWD', 'Any'] as const
export const PositionSchema = z.enum(POSITIONS).catch('MID')
export type Position = z.infer<typeof PositionSchema>

export const ATTENDANCE_STATUSES = ['present', 'late', 'absent'] as const
export const AttendanceStatusSchema = z.enum(ATTENDANCE_STATUSES)
export type AttendanceStatus = z.infer<typeof AttendanceStatusSchema>

export const COMPETITIONS = ['league', 'cup', 'friendly', 'tournament'] as const
export const CompetitionSchema = z.enum(COMPETITIONS).catch('league')
export type Competition = z.infer<typeof CompetitionSchema>

export const APPEARANCE_KINDS = ['started', 'sub', 'dnp'] as const
export type AppearanceKind = (typeof APPEARANCE_KINDS)[number]

export const DRILL_CATEGORIES = [
  'Warm-Up',
  'Passing & Receiving',
  'Dribbling & Ball Control',
  'Shooting & Finishing',
  'Defending',
  'Small-Sided Games',
  'Cool-Down',
] as const
export const DrillCategorySchema = z.enum(DRILL_CATEGORIES).catch('Warm-Up')
export type DrillCategory = z.infer<typeof DrillCategorySchema>

// ── Player ───────────────────────────────────────────────────────────────

export const PlayerSchema = z.object({
  id: z.string().min(1),
  first_name: text,
  last_name: text,
  /** Kit number as typed ("7", "07", ""), kept as text. */
  number: z.coerce.string().catch(''),
  position: PositionSchema,
  dob: day,
  parent_name: text,
  parent_phone: text,
  parent_email: text,
  medical_notes: text,
  status: z.enum(['active', 'inactive']).catch('active'),
  created_at: text,
  deleted_at: deletedAt,
})
export type Player = z.infer<typeof PlayerSchema>

// ── Drills ───────────────────────────────────────────────────────────────

export const DrillSchema = z.object({
  id: z.string().min(1),
  category: DrillCategorySchema,
  name: text,
  description: text,
  coaching_points: text,
  duration_minutes: count,
  players_needed: text,
  equipment: text,
  source: z.enum(['library', 'custom']).optional().catch(undefined),
  created_at: optionalText,
  deleted_at: deletedAt,
})
export type Drill = z.infer<typeof DrillSchema>

/** A drill placed in a session. Custom drills keep a copy so the plan survives deleting the drill. */
export const DrillRefSchema = z.object({
  drill_id: z.string().min(1),
  source: z.enum(['library', 'custom']).catch('library'),
  custom_data: DrillSchema.optional().catch(undefined),
})
export type DrillRef = z.infer<typeof DrillRefSchema>

// ── Session ──────────────────────────────────────────────────────────────

export const AttendanceEntrySchema = z.object({
  player_id: z.string().min(1),
  status: AttendanceStatusSchema.catch('present'),
})
export type AttendanceEntry = z.infer<typeof AttendanceEntrySchema>

/** Parse each item on its own and drop the broken ones, so one bad row never loses the rest. */
export function listOf<T extends z.ZodType>(item: T) {
  return z
    .array(z.unknown())
    .catch([])
    .transform((rows) =>
      rows.flatMap((row) => {
        const parsed = item.safeParse(row)
        return parsed.success ? [parsed.data as z.output<T>] : []
      }),
    )
}

export const SessionSchema = z.object({
  id: z.string().min(1),
  date: day,
  theme: text,
  location: text,
  duration_minutes: z.coerce.number().int().min(0).catch(60),
  drills: listOf(DrillRefSchema),
  attendance: listOf(AttendanceEntrySchema),
  status: z.enum(['planned', 'done']).catch('planned'),
  post_session_notes: text,
  created_at: text,
  deleted_at: deletedAt,
})
export type Session = z.infer<typeof SessionSchema>

// ── Match ────────────────────────────────────────────────────────────────

export const AppearanceSchema = z.object({
  player_id: z.string().min(1),
  played: z.enum(APPEARANCE_KINDS).catch('started'),
})
export type Appearance = z.infer<typeof AppearanceSchema>

/** One goal or one assist. A player who scores twice has two entries. */
export const MatchEventSchema = z.object({
  player_id: z.string().min(1),
  minute: z.coerce.number().int().min(0).optional().catch(undefined),
})
export type MatchEvent = z.infer<typeof MatchEventSchema>

export const MatchSchema = z.object({
  id: z.string().min(1),
  date: day,
  opponent: text,
  home_away: z.enum(['home', 'away']).catch('home'),
  competition: CompetitionSchema,
  our_score: count,
  their_score: count,
  appearances: listOf(AppearanceSchema),
  goals: listOf(MatchEventSchema),
  assists: listOf(MatchEventSchema),
  match_notes: text,
  created_at: text,
  deleted_at: deletedAt,
})
export type Match = z.infer<typeof MatchSchema>

// ── Settings ─────────────────────────────────────────────────────────────

export const AGE_GROUPS = ['U6', 'U7', 'U8', 'U9', 'U10', 'U11', 'U12', 'U13', 'U14', 'U15', 'U16', 'U17', 'U18'] as const

export const SettingsSchema = z.object({
  team_name: text,
  age_group: text.transform((v) => v || 'U10'),
  state: text,
  home_ground: text,
  season_start: day,
  season_end: day,
  coach_name: text,
  license: optionalText,
  /** Kept only so older saves round-trip; Charter is soccer-only now. */
  sport: optionalText,
})
export type Settings = z.infer<typeof SettingsSchema>

export const DEFAULT_SETTINGS: Settings = SettingsSchema.parse({})

// ── Whole dataset ────────────────────────────────────────────────────────

/** Everything Charter stores on the device. */
export interface Dataset {
  players: Player[]
  sessions: Session[]
  matches: Match[]
  customDrills: Drill[]
  settings: Settings
  onboarded: boolean
}

export const EMPTY_DATASET: Dataset = {
  players: [],
  sessions: [],
  matches: [],
  customDrills: [],
  settings: DEFAULT_SETTINGS,
  onboarded: false,
}

export const PlayersSchema = listOf(PlayerSchema)
export const SessionsSchema = listOf(SessionSchema)
export const MatchesSchema = listOf(MatchSchema)
export const DrillsSchema = listOf(DrillSchema)
