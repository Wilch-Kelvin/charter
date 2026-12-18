import { move } from '../../core/collections'
import { resolveDrill } from '../../core/drills'
import type { Drill, DrillRef } from '../../core/schema'
import { Icon } from '../../ui/Icon'

const mono = "'IBM Plex Mono',monospace"

interface DrillPlanProps {
  plan: readonly DrillRef[]
  customDrills: readonly Drill[]
  /** Reorder and remove controls; omit for a read-only plan. */
  onChange?: (plan: DrillRef[]) => void
  /** Run mode: indexes ticked off during practice. */
  checked?: readonly number[]
  onToggle?: (index: number) => void
}

/** The ordered drills of a session. */
export function DrillPlan({ plan, customDrills, onChange, checked, onToggle }: DrillPlanProps) {
  return (
    <ol style={{ display: 'flex', flexDirection: 'column', gap: 6, listStyle: 'none' }}>
      {plan.map((ref, idx) => {
        const drill = resolveDrill(ref, customDrills)
        const done = checked?.includes(idx) ?? false
        return (
          <li key={`${ref.drill_id}-${idx}`} style={{ background: done ? 'var(--lime-d2)' : 'var(--bg2)', border: `1px solid ${done ? 'rgba(200,241,53,.2)' : 'var(--border2)'}`, borderRadius: 8, padding: '10px 12px', display: 'flex', alignItems: 'center', gap: 10 }}>
            <span style={{ fontSize: 11, fontWeight: 700, color: 'var(--txt3)', width: 18, textAlign: 'center', fontFamily: mono, flexShrink: 0 }}>{idx + 1}</span>
            <div style={{ flex: 1, minWidth: 0 }}>
              <div style={{ fontWeight: 600, fontSize: 14, textDecoration: done ? 'line-through' : 'none', opacity: done ? 0.5 : 1 }}>{drill?.name ?? 'Drill no longer available'}</div>
              {drill && <div style={{ fontSize: 12, color: 'var(--txt3)' }}>{drill.duration_minutes} min{drill.equipment ? ` · ${drill.equipment}` : ''}</div>}
            </div>
            {onToggle ? (
              <button aria-label={done ? 'Mark not done' : 'Mark done'} aria-pressed={done} onClick={() => onToggle(idx)} style={{ width: 28, height: 28, borderRadius: '50%', background: done ? 'var(--lime)' : 'var(--bg3)', border: `2px solid ${done ? 'var(--lime)' : 'var(--border)'}`, display: 'flex', alignItems: 'center', justifyContent: 'center', cursor: 'pointer' }}>
                {done && <Icon n="check" s={14} c="#0e0e10" />}
              </button>
            ) : onChange ? (
              <div style={{ display: 'flex', gap: 2 }}>
                <button className="icon-btn" aria-label="Move up" onClick={() => onChange(move(plan, idx, -1))}><Icon n="up" s={14} /></button>
                <button className="icon-btn" aria-label="Move down" onClick={() => onChange(move(plan, idx, 1))}><Icon n="down" s={14} /></button>
                <button className="icon-btn" aria-label="Remove drill" style={{ color: 'var(--red)' }} onClick={() => onChange(plan.filter((_, i) => i !== idx))}><Icon n="trash" s={14} /></button>
              </div>
            ) : null}
          </li>
        )
      })}
    </ol>
  )
}
