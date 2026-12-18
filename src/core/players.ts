import { live } from './collections'
import type { Player, Position } from './schema'

export const fullName = (p: Pick<Player, 'first_name' | 'last_name'>): string =>
  `${p.first_name} ${p.last_name}`.trim()

export const initials = (p: Pick<Player, 'first_name' | 'last_name'>): string =>
  `${p.first_name.charAt(0)}${p.last_name.charAt(0)}`.toUpperCase() || '?'

/** Kit number as a number for sorting; players without one sort last. */
export function kitOrder(p: Pick<Player, 'number'>): number {
  const n = Number.parseInt(p.number, 10)
  return Number.isNaN(n) ? Number.MAX_SAFE_INTEGER : n
}

export const byKit = (a: Player, b: Player): number =>
  kitOrder(a) - kitOrder(b) || fullName(a).localeCompare(fullName(b))

/** Live, active players in kit-number order: the squad for register and team sheets. */
export function activeSquad(players: readonly Player[]): Player[] {
  return live(players).filter((p) => p.status === 'active').sort(byKit)
}

export const POSITION_GROUPS: readonly { key: Position; label: string }[] = [
  { key: 'GK', label: 'Goalkeepers' },
  { key: 'DEF', label: 'Defenders' },
  { key: 'MID', label: 'Midfielders' },
  { key: 'FWD', label: 'Forwards' },
  { key: 'Any', label: 'Any position' },
]

/** Case-insensitive match on name or position. */
export function matchesSearch(p: Player, query: string): boolean {
  const q = query.trim().toLowerCase()
  if (!q) return true
  return `${fullName(p)} ${p.position} ${p.number}`.toLowerCase().includes(q)
}

/** New-player input with every optional field filled in. */
export type PlayerInput = Omit<Player, 'id' | 'created_at' | 'deleted_at'>

export const EMPTY_PLAYER: PlayerInput = {
  first_name: '',
  last_name: '',
  number: '',
  position: 'MID',
  dob: '',
  parent_name: '',
  parent_phone: '',
  parent_email: '',
  medical_notes: '',
  status: 'active',
}

/** A player needs a first and last name. */
export const isValidPlayer = (p: Pick<Player, 'first_name' | 'last_name'>): boolean =>
  p.first_name.trim().length > 0 && p.last_name.trim().length > 0
