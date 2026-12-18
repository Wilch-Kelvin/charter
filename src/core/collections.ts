/**
 * Small immutable helpers for lists of records with an `id`.
 * Every function returns a new array, which is what lets React see a change.
 */

interface Identified { id: string }
interface SoftDeletable { deleted_at?: string | undefined }

/** Records that have not been soft-deleted. */
export function live<T extends SoftDeletable>(items: readonly T[]): T[] {
  return items.filter((item) => !item.deleted_at)
}

/** Find a live record by id. */
export function findLive<T extends Identified & SoftDeletable>(items: readonly T[], id: string): T | undefined {
  return items.find((item) => item.id === id && !item.deleted_at)
}

/** Apply a partial update to the record with this id. Unknown ids leave the list unchanged. */
export function patchById<T extends Identified>(items: readonly T[], id: string, patch: Partial<Omit<T, 'id'>>): T[] {
  return items.map((item) => (item.id === id ? { ...item, ...patch } : item))
}

/** Mark a record deleted instead of removing it, so references to it keep working. */
export function softDelete<T extends Identified & SoftDeletable>(items: readonly T[], id: string, at: string): T[] {
  return items.map((item) => (item.id === id ? { ...item, deleted_at: at } : item))
}

/** Move the item at `index` by `offset` places, clamped to the list. */
export function move<T>(items: readonly T[], index: number, offset: number): T[] {
  const target = index + offset
  if (index < 0 || index >= items.length || target < 0 || target >= items.length) return [...items]
  const next = [...items]
  const [item] = next.splice(index, 1)
  if (item !== undefined) next.splice(target, 0, item)
  return next
}
