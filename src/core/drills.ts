import { live } from './collections'
import { DRILL_LIBRARY } from './drillLibrary'
import type { Drill, DrillCategory, DrillRef } from './schema'

export { DRILL_LIBRARY }

/** The drill a session points at: library, saved copy, or the custom drill itself. */
export function resolveDrill(ref: DrillRef, customDrills: readonly Drill[]): Drill | undefined {
  if (ref.source === 'custom') return ref.custom_data ?? customDrills.find((d) => d.id === ref.drill_id)
  return DRILL_LIBRARY.find((d) => d.id === ref.drill_id)
}

/** A session reference for a drill. Custom drills carry a copy so deleting the drill later keeps the plan intact. */
export function refFor(drill: Drill, source: DrillRef['source']): DrillRef {
  return source === 'custom'
    ? { drill_id: drill.id, source, custom_data: drill }
    : { drill_id: drill.id, source }
}

/** Add a drill to a plan unless it is already there. */
export function addToPlan(plan: readonly DrillRef[], drill: Drill, source: DrillRef['source']): DrillRef[] {
  return plan.some((d) => d.drill_id === drill.id) ? [...plan] : [...plan, refFor(drill, source)]
}

export function planMinutes(plan: readonly DrillRef[], customDrills: readonly Drill[]): number {
  return plan.reduce((sum, ref) => sum + (resolveDrill(ref, customDrills)?.duration_minutes ?? 0), 0)
}

export function filterDrills(drills: readonly Drill[], query: string, category: DrillCategory | 'All'): Drill[] {
  const q = query.trim().toLowerCase()
  return live(drills).filter(
    (d) =>
      (category === 'All' || d.category === category) &&
      (!q || d.name.toLowerCase().includes(q) || d.category.toLowerCase().includes(q)),
  )
}

/** CSS class for a category pill (defined in index.css). */
export const CATEGORY_CLASS: Readonly<Record<DrillCategory, string>> = {
  'Warm-Up': 'cat-warmup',
  'Passing & Receiving': 'cat-passing',
  'Dribbling & Ball Control': 'cat-dribbling',
  'Shooting & Finishing': 'cat-shooting',
  Defending: 'cat-defending',
  'Small-Sided Games': 'cat-ssg',
  'Cool-Down': 'cat-cooldown',
}

export type DrillInput = Omit<Drill, 'id' | 'source' | 'created_at' | 'deleted_at'>

export const EMPTY_DRILL: DrillInput = {
  name: '',
  category: 'Warm-Up',
  description: '',
  coaching_points: '',
  duration_minutes: 8,
  players_needed: 'Any',
  equipment: '',
}
