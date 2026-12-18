import { describe, expect, it } from 'vitest'
import { findLive, live, move, patchById, softDelete } from './collections'

interface Row { id: string; n: number; deleted_at?: string }
const rows: Row[] = [{ id: 'a', n: 1 }, { id: 'b', n: 2 }, { id: 'c', n: 3 }]

describe('collections', () => {
  it('patches only the matching record and returns a new array', () => {
    const next = patchById(rows, 'b', { n: 20 })
    expect(next.map((r) => r.n)).toEqual([1, 20, 3])
    expect(next).not.toBe(rows)
    expect(rows[1]?.n).toBe(2)
  })

  it('soft-deletes so the record is hidden but still there', () => {
    const next = softDelete(rows, 'a', '2026-12-18T10:00:00.000Z')
    expect(next).toHaveLength(3)
    expect(live(next).map((r) => r.id)).toEqual(['b', 'c'])
    expect(findLive(next, 'a')).toBeUndefined()
    expect(findLive(next, 'b')?.n).toBe(2)
  })

  it('moves an item and ignores moves past either end', () => {
    expect(move(['x', 'y', 'z'], 0, 1)).toEqual(['y', 'x', 'z'])
    expect(move(['x', 'y', 'z'], 2, -2)).toEqual(['z', 'x', 'y'])
    expect(move(['x', 'y', 'z'], 0, -1)).toEqual(['x', 'y', 'z'])
    expect(move(['x', 'y', 'z'], 2, 1)).toEqual(['x', 'y', 'z'])
  })
})
