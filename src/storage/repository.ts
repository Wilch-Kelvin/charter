/**
 * The one place Charter reads and writes saved data.
 *
 * Shape: an in-memory snapshot of the whole Dataset, loaded once from
 * storage, replaced (never mutated) on every change, written back, then
 * listeners are told. React reads it with useSyncExternalStore (see
 * src/app/useData.ts), so every screen re-renders after a save without
 * manual refresh() calls.
 *
 * Storage is injected, so tests use an in-memory map and a later sync layer
 * (e.g. Supabase) can sit behind the same API.
 */
import { datasetFromRaw, STORAGE_KEYS } from '../core/backup'
import { patchById, softDelete } from '../core/collections'
import type { DrillInput } from '../core/drills'
import type { PlayerInput } from '../core/players'
import {
  DEFAULT_SETTINGS,
  EMPTY_DATASET,
  type Dataset,
  type Drill,
  type Match,
  type Player,
  type Session,
  type Settings,
} from '../core/schema'

/** The subset of the Web Storage API the repository needs. */
export interface KeyValueStorage {
  getItem(key: string): string | null
  setItem(key: string, value: string): void
  removeItem(key: string): void
}

export interface RepositoryOptions {
  storage: KeyValueStorage
  newId?: () => string
  now?: () => string
  /** Called when a write fails (e.g. storage full or private mode). */
  onWriteError?: (error: unknown) => void
}

export type SessionInput = Omit<Session, 'id' | 'created_at' | 'deleted_at'>
export type MatchInput = Omit<Match, 'id' | 'created_at' | 'deleted_at'>

const defaultId = (): string =>
  globalThis.crypto?.randomUUID?.() ?? `${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 10)}`

function readJson(storage: KeyValueStorage, key: string): unknown {
  try {
    const raw = storage.getItem(key)
    return raw === null ? undefined : (JSON.parse(raw) as unknown)
  } catch {
    // Unparseable value: treat as missing rather than crash the app.
    return undefined
  }
}

export function loadDataset(storage: KeyValueStorage): Dataset {
  return datasetFromRaw({
    players: readJson(storage, STORAGE_KEYS.players),
    sessions: readJson(storage, STORAGE_KEYS.sessions),
    matches: readJson(storage, STORAGE_KEYS.matches),
    customDrills: readJson(storage, STORAGE_KEYS.customDrills),
    settings: readJson(storage, STORAGE_KEYS.settings),
    onboarded: readJson(storage, STORAGE_KEYS.onboarded),
  })
}

export function createRepository({ storage, newId = defaultId, now = () => new Date().toISOString(), onWriteError }: RepositoryOptions) {
  let data: Dataset = loadDataset(storage)
  const listeners = new Set<() => void>()

  /** Swap in the next snapshot, persist only the parts that changed, notify. */
  function commit(next: Dataset): void {
    const prev = data
    data = next
    try {
      for (const key of Object.keys(STORAGE_KEYS) as (keyof Dataset)[]) {
        if (next[key] !== prev[key]) storage.setItem(STORAGE_KEYS[key], JSON.stringify(next[key]))
      }
    } catch (error) {
      onWriteError?.(error)
    }
    listeners.forEach((listener) => listener())
  }

  const stamp = () => ({ id: newId(), created_at: now() })

  return {
    getSnapshot: (): Dataset => data,
    subscribe(listener: () => void): () => void {
      listeners.add(listener)
      return () => listeners.delete(listener)
    },

    // Players
    addPlayer(input: PlayerInput): Player {
      const player: Player = { ...input, ...stamp() }
      commit({ ...data, players: [...data.players, player] })
      return player
    },
    updatePlayer(id: string, patch: Partial<PlayerInput>): void {
      commit({ ...data, players: patchById(data.players, id, patch) })
    },
    removePlayer(id: string): void {
      commit({ ...data, players: softDelete(data.players, id, now()) })
    },

    // Sessions
    addSession(input: SessionInput): Session {
      const session: Session = { ...input, ...stamp() }
      commit({ ...data, sessions: [...data.sessions, session] })
      return session
    },
    updateSession(id: string, patch: Partial<SessionInput>): void {
      commit({ ...data, sessions: patchById(data.sessions, id, patch) })
    },
    removeSession(id: string): void {
      commit({ ...data, sessions: softDelete(data.sessions, id, now()) })
    },

    // Matches
    addMatch(input: MatchInput): Match {
      const match: Match = { ...input, ...stamp() }
      commit({ ...data, matches: [...data.matches, match] })
      return match
    },
    updateMatch(id: string, patch: Partial<MatchInput>): void {
      commit({ ...data, matches: patchById(data.matches, id, patch) })
    },
    removeMatch(id: string): void {
      commit({ ...data, matches: softDelete(data.matches, id, now()) })
    },

    // Custom drills
    addCustomDrill(input: DrillInput): Drill {
      const drill: Drill = { ...input, ...stamp(), source: 'custom' }
      commit({ ...data, customDrills: [...data.customDrills, drill] })
      return drill
    },
    removeCustomDrill(id: string): void {
      commit({ ...data, customDrills: softDelete(data.customDrills, id, now()) })
    },

    // Settings and lifecycle
    saveSettings(settings: Settings): void {
      commit({ ...data, settings })
    },
    completeOnboarding(): void {
      commit({ ...data, onboarded: true })
    },
    /** Replace everything (restore a backup or load the demo squad). */
    replaceAll(next: Dataset): void {
      commit(next)
    },
    /** Wipe all Charter data from the device. */
    clearAll(): void {
      for (const key of Object.values(STORAGE_KEYS)) storage.removeItem(key)
      data = { ...EMPTY_DATASET, settings: DEFAULT_SETTINGS }
      listeners.forEach((listener) => listener())
    },
  }
}

export type Repository = ReturnType<typeof createRepository>
