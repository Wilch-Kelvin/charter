import { useState } from 'react'
import { addToPlan, planMinutes } from '../../core/drills'
import { localToday } from '../../core/dates'
import type { DrillRef } from '../../core/schema'
import { useData } from '../../app/useData'
import { repo } from '../../storage'
import { Field, Sheet } from '../../ui/Modal'
import { DrillPicker } from './DrillPicker'
import { DrillPlan } from './DrillPlan'

export function AddSessionSheet({ onClose, initialPlan = [], onSaved }: { onClose: () => void; initialPlan?: DrillRef[]; onSaved?: () => void }) {
  const { customDrills, settings } = useData()
  const [form, setForm] = useState({ date: localToday(), theme: '', location: settings.home_ground, duration_minutes: 60 })
  const [plan, setPlan] = useState<DrillRef[]>(initialPlan)
  const [picking, setPicking] = useState(false)
  const set = <K extends keyof typeof form>(key: K, value: (typeof form)[K]) => setForm((f) => ({ ...f, [key]: value }))

  function save() {
    if (!form.date) return
    repo.addSession({ ...form, drills: plan, attendance: [], status: 'planned', post_session_notes: '' })
    onClose()
    onSaved?.()
  }

  return (
    <>
      <Sheet title="Plan Session" onClose={onClose}>
        <div style={{ display: 'flex', gap: 10 }}>
          <Field label="Date" style={{ flex: 1 }}><input className="inp" type="date" value={form.date} onChange={(e) => set('date', e.target.value)} /></Field>
          <Field label="Minutes" style={{ width: 90 }}><input className="inp" type="number" min={15} max={180} value={form.duration_minutes} onChange={(e) => set('duration_minutes', Number.parseInt(e.target.value, 10) || 60)} /></Field>
        </div>
        <Field label="Theme"><input className="inp" value={form.theme} onChange={(e) => set('theme', e.target.value)} placeholder="e.g. Pressing, Finishing..." /></Field>
        <Field label="Location" style={{ marginBottom: 16 }}><input className="inp" value={form.location} onChange={(e) => set('location', e.target.value)} placeholder="Field name" /></Field>
        <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: 10 }}>
          <span className="lbl" style={{ margin: 0 }}>Drills {plan.length > 0 && `(${planMinutes(plan, customDrills)} min)`}</span>
          <button className="link-btn" onClick={() => setPicking(true)}>+ Add Drills</button>
        </div>
        {plan.length === 0
          ? <div style={{ textAlign: 'center', padding: 16, color: 'var(--txt3)', fontSize: 13, background: 'var(--bg3)', borderRadius: 8, border: '1px dashed var(--border)', marginBottom: 16 }}>No drills added yet</div>
          : <div style={{ marginBottom: 16 }}><DrillPlan plan={plan} customDrills={customDrills} onChange={setPlan} /></div>}
        <button className="btn-primary" onClick={save}>Save Session</button>
      </Sheet>
      {picking && <DrillPicker selectedIds={plan.map((d) => d.drill_id)} onAdd={(d, source) => setPlan((p) => addToPlan(p, d, source))} onClose={() => setPicking(false)} />}
    </>
  )
}
