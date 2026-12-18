import { useState } from 'react'
import { EMPTY_PLAYER, isValidPlayer, type PlayerInput } from '../../core/players'
import { POSITIONS } from '../../core/schema'
import { repo } from '../../storage'
import { Choice, Field, Group, Sheet } from '../../ui/Modal'

export function AddPlayerSheet({ onClose }: { onClose: () => void }) {
  const [form, setForm] = useState<PlayerInput>(EMPTY_PLAYER)
  const set = <K extends keyof PlayerInput>(key: K, value: PlayerInput[K]) => setForm((f) => ({ ...f, [key]: value }))
  const valid = isValidPlayer(form)

  function save() {
    if (!valid) return
    repo.addPlayer({ ...form, first_name: form.first_name.trim(), last_name: form.last_name.trim() })
    onClose()
  }

  return (
    <Sheet title="Add Player" onClose={onClose}>
      <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 10 }}>
        <Field label="First Name *"><input className="inp" value={form.first_name} onChange={(e) => set('first_name', e.target.value)} placeholder="Marcus" autoFocus /></Field>
        <Field label="Last Name *"><input className="inp" value={form.last_name} onChange={(e) => set('last_name', e.target.value)} placeholder="Rivera" /></Field>
      </div>
      <div style={{ display: 'grid', gridTemplateColumns: '80px 1fr', gap: 10 }}>
        <Field label="# Kit"><input className="inp" inputMode="numeric" value={form.number} onChange={(e) => set('number', e.target.value)} placeholder="9" /></Field>
        <Group label="Position"><Choice options={POSITIONS} value={form.position} onChange={(v) => set('position', v)} /></Group>
      </div>
      <Field label="Date of Birth"><input className="inp" type="date" value={form.dob} onChange={(e) => set('dob', e.target.value)} /></Field>
      <Field label="Parent / Guardian"><input className="inp" value={form.parent_name} onChange={(e) => set('parent_name', e.target.value)} placeholder="Full name" /></Field>
      <Field label="Parent Phone"><input className="inp" type="tel" value={form.parent_phone} onChange={(e) => set('parent_phone', e.target.value)} placeholder="555-0100" /></Field>
      <Field label="Medical Notes" style={{ marginBottom: 16 }}><textarea className="inp" value={form.medical_notes} onChange={(e) => set('medical_notes', e.target.value)} placeholder="Allergies, conditions, etc." /></Field>
      <button className="btn-primary" onClick={save} disabled={!valid} style={{ opacity: valid ? 1 : 0.5 }}>Add to Squad</button>
    </Sheet>
  )
}
