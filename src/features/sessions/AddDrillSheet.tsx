import { useState } from 'react'
import { EMPTY_DRILL, type DrillInput } from '../../core/drills'
import { DRILL_CATEGORIES, type Drill } from '../../core/schema'
import { repo } from '../../storage'
import { Field, Sheet } from '../../ui/Modal'

export function AddDrillSheet({ onClose, onSaved }: { onClose: () => void; onSaved: (drill: Drill) => void }) {
  const [form, setForm] = useState<DrillInput>(EMPTY_DRILL)
  const set = <K extends keyof DrillInput>(key: K, value: DrillInput[K]) => setForm((f) => ({ ...f, [key]: value }))
  const valid = form.name.trim().length > 0

  function save() {
    if (!valid) return
    onSaved(repo.addCustomDrill({ ...form, name: form.name.trim() }))
    onClose()
  }

  return (
    <Sheet title="Create Custom Drill" onClose={onClose}>
      <Field label="Drill Name *"><input className="inp" value={form.name} onChange={(e) => set('name', e.target.value)} placeholder="e.g. Box-to-Box Sprint" autoFocus /></Field>
      <Field label="Category">
        <select className="inp" value={form.category} onChange={(e) => set('category', DRILL_CATEGORIES.find((c) => c === e.target.value) ?? 'Warm-Up')}>
          {DRILL_CATEGORIES.map((c) => <option key={c} value={c}>{c}</option>)}
        </select>
      </Field>
      <Field label="Description"><textarea className="inp" value={form.description} onChange={(e) => set('description', e.target.value)} placeholder="What does the drill look like? How does it work?" /></Field>
      <Field label="Coaching Points"><textarea className="inp" value={form.coaching_points} onChange={(e) => set('coaching_points', e.target.value)} placeholder="What do you say to players?" style={{ minHeight: 64 }} /></Field>
      <div style={{ display: 'flex', gap: 10 }}>
        <Field label="Duration (min)" style={{ flex: 1 }}><input className="inp" type="number" min={1} max={60} value={form.duration_minutes} onChange={(e) => set('duration_minutes', Math.max(0, Number.parseInt(e.target.value, 10) || 0))} /></Field>
        <Field label="Players Needed" style={{ flex: 1 }}><input className="inp" value={form.players_needed} onChange={(e) => set('players_needed', e.target.value)} placeholder="Any, 6-8, 10+" /></Field>
      </div>
      <Field label="Equipment" style={{ marginBottom: 16 }}><input className="inp" value={form.equipment} onChange={(e) => set('equipment', e.target.value)} placeholder="Cones, balls, bibs" /></Field>
      <button className="btn-primary" onClick={save} disabled={!valid} style={{ opacity: valid ? 1 : 0.5 }}>Save Drill</button>
    </Sheet>
  )
}
