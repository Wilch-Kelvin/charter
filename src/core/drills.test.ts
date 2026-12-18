import { describe, expect, it } from 'vitest'
import { addToPlan, DRILL_LIBRARY, filterDrills, planMinutes, resolveDrill } from './drills'
import { buildSampleData } from './sampleData'
import type { Drill } from './schema'

const custom: Drill = { id: 'c1', name: 'Box Sprint', category: 'Warm-Up', description: '', coaching_points: '', duration_minutes: 6, players_needed: 'Any', equipment: '', source: 'custom' }

describe('drills', () => {
  it('has 70 library drills with unique ids', () => {
    expect(DRILL_LIBRARY).toHaveLength(70)
    expect(new Set(DRILL_LIBRARY.map((d) => d.id)).size).toBe(70)
  })

  it('resolves every drill the demo squad uses', () => {
    let n = 0
    const demo = buildSampleData('2026-12-18', () => `id${n++}`, '2026-12-18T10:00:00.000Z')
    const refs = demo.sessions.flatMap((s) => s.drills)
    expect(refs.every((r) => resolveDrill(r, []))).toBe(true)
  })

  it('keeps a copy of custom drills in the plan so deleting the drill keeps the plan', () => {
    const [ref] = addToPlan([], custom, 'custom')
    expect(ref && resolveDrill(ref, [])).toEqual(custom)
  })

  it('does not add the same drill twice and totals the minutes', () => {
    const wu01 = DRILL_LIBRARY.find((d) => d.id === 'wu01')
    if (!wu01) throw new Error('wu01 missing from the library')
    const plan = addToPlan(addToPlan(addToPlan([], wu01, 'library'), wu01, 'library'), custom, 'custom')
    expect(plan).toHaveLength(2)
    expect(planMinutes(plan, [])).toBe(wu01.duration_minutes + 6)
  })

  it('filters by category and search text', () => {
    expect(filterDrills(DRILL_LIBRARY, '', 'Cool-Down').every((d) => d.category === 'Cool-Down')).toBe(true)
    expect(filterDrills(DRILL_LIBRARY, 'rondo', 'All').map((d) => d.id)).toContain('wu04')
  })
})
