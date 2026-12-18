import { useRef, useState, type ChangeEvent, type ReactNode } from 'react'
import { attendanceReport, backupFileName, createBackup, describeDataset, parseBackup } from '../../core/backup'
import { localToday } from '../../core/dates'
import { AGE_GROUPS, type Settings } from '../../core/schema'
import { useData } from '../../app/useData'
import { repo } from '../../storage'
import { downloadText } from '../../ui/download'

const US_STATES = [
  'AL', 'AK', 'AZ', 'AR', 'CA', 'CO', 'CT', 'DE', 'FL', 'GA', 'HI', 'ID', 'IL', 'IN', 'IA',
  'KS', 'KY', 'LA', 'ME', 'MD', 'MA', 'MI', 'MN', 'MS', 'MO', 'MT', 'NE', 'NV', 'NH', 'NJ',
  'NM', 'NY', 'NC', 'ND', 'OH', 'OK', 'OR', 'PA', 'RI', 'SC', 'SD', 'TN', 'TX', 'UT', 'VT',
  'VA', 'WA', 'WV', 'WI', 'WY', 'DC',
] as const
const mono = "'IBM Plex Mono',monospace"

// Defined at module level, not inside SettingsPage: a component declared
// inside another is a new type on every render, so React remounted every
// input and the cursor left the box after each keystroke.
function Section({ title, children }: { title: string; children: ReactNode }) {
  return (
    <section style={{ marginBottom: 20 }}>
      <h2 style={{ fontSize: 11, fontWeight: 600, color: 'var(--txt3)', fontFamily: mono, textTransform: 'uppercase', letterSpacing: 1, marginBottom: 10 }}>{title}</h2>
      <div style={{ background: 'var(--bg2)', border: '1px solid var(--border2)', borderRadius: 12, overflow: 'hidden' }}>{children}</div>
    </section>
  )
}

function Row({ label, children, last = false }: { label: string; children: ReactNode; last?: boolean }) {
  return (
    <div style={{ padding: '12px 16px', borderBottom: last ? 'none' : '1px solid var(--border2)' }}>
      <div className="lbl">{label}</div>
      {children}
    </div>
  )
}

const btnRow = { width: '100%', padding: '11px', border: '1px solid var(--border)', fontWeight: 600, borderRadius: 8, cursor: 'pointer', fontFamily: 'inherit', fontSize: 13, background: 'var(--bg3)' } as const

export function SettingsPage() {
  const data = useData()
  const [form, setForm] = useState<Settings>(data.settings)
  const [saved, setSaved] = useState(false)
  const [confirmClear, setConfirmClear] = useState(false)
  const [importError, setImportError] = useState<string | null>(null)
  const fileInput = useRef<HTMLInputElement>(null)
  const set = <K extends keyof Settings>(key: K, value: Settings[K]) => { setForm((f) => ({ ...f, [key]: value })); setSaved(false) }

  function save() {
    repo.saveSettings(form)
    setSaved(true)
    setTimeout(() => setSaved(false), 2000)
  }

  function exportBackup() {
    const file = createBackup(data, new Date().toISOString())
    downloadText(backupFileName(data.settings.team_name, localToday()), JSON.stringify(file, null, 2), 'application/json')
  }

  async function importBackup(e: ChangeEvent<HTMLInputElement>) {
    const file = e.target.files?.[0]
    e.target.value = ''
    if (!file) return
    const result = parseBackup(await file.text())
    if (!result.ok) { setImportError(result.error); return }
    setImportError(null)
    // Restoring replaces everything on this device, so always ask first.
    const ok = window.confirm(`Restore ${describeDataset(result.data)}?\n\nThis replaces what is on this device now (${describeDataset(data)}). Export a backup first if you want to keep it.`)
    if (!ok) return
    repo.replaceAll(result.data)
    setForm(result.data.settings)
  }

  function exportAttendance() {
    downloadText(`charter-attendance-${localToday()}.txt`, attendanceReport(data, new Date().toLocaleDateString('en-US')), 'text/plain')
  }

  return (
    <div style={{ display: 'flex', flexDirection: 'column', height: '100%' }}>
      <div className="ph" style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', paddingBottom: 8 }}>
        <h1 className="pt">Setup</h1>
        <button onClick={save} style={{ padding: '8px 18px', background: saved ? 'var(--bg3)' : 'var(--lime)', color: saved ? 'var(--lime)' : '#0e0e10', fontWeight: 700, fontSize: 14, border: 'none', borderRadius: 8, cursor: 'pointer', fontFamily: 'inherit', transition: 'all .2s' }}>
          {saved ? 'Saved!' : 'Save'}
        </button>
      </div>

      <div className="page-content" style={{ paddingTop: 12 }}>
        <div style={{ padding: '0 20px' }}>
          <Section title="Team Info">
            <Row label="Team Name"><input className="inp" aria-label="Team name" value={form.team_name} onChange={(e) => set('team_name', e.target.value)} placeholder="e.g. Riverside FC" /></Row>
            <Row label="Age Group">
              <select className="inp" aria-label="Age group" value={form.age_group} onChange={(e) => set('age_group', e.target.value)}>
                {AGE_GROUPS.map((a) => <option key={a} value={a}>{a}</option>)}
              </select>
            </Row>
            <Row label="State">
              <select className="inp" aria-label="State" value={form.state} onChange={(e) => set('state', e.target.value)}>
                <option value="">Select state...</option>
                {US_STATES.map((s) => <option key={s} value={s}>{s}</option>)}
              </select>
            </Row>
            <Row label="Home Field" last><input className="inp" aria-label="Home field" value={form.home_ground} onChange={(e) => set('home_ground', e.target.value)} placeholder="Riverside Fields" /></Row>
          </Section>

          <Section title="Season">
            <Row label="Season Start"><input className="inp" aria-label="Season start" type="date" value={form.season_start} onChange={(e) => set('season_start', e.target.value)} /></Row>
            <Row label="Season End" last><input className="inp" aria-label="Season end" type="date" value={form.season_end} onChange={(e) => set('season_end', e.target.value)} /></Row>
          </Section>

          <Section title="Coach Info">
            <Row label="Coach Name"><input className="inp" aria-label="Coach name" value={form.coach_name} onChange={(e) => set('coach_name', e.target.value)} placeholder="Your name" /></Row>
            <Row label="License Number (optional)" last><input className="inp" aria-label="License number" value={form.license ?? ''} onChange={(e) => set('license', e.target.value)} placeholder="e.g. USSF-D" /></Row>
          </Section>

          <Section title="Data and Backup">
            <Row label="Export Backup">
              <button onClick={exportBackup} style={{ ...btnRow, color: 'var(--lime)' }}>Download Backup (.json)</button>
              <p style={{ fontSize: 11, color: 'var(--txt3)', marginTop: 6 }}>Saves all players, sessions, matches, drills and settings. Restore on any device.</p>
            </Row>
            <Row label="Restore from Backup">
              <input ref={fileInput} type="file" accept=".json,application/json" onChange={(e) => void importBackup(e)} style={{ display: 'none' }} />
              <button onClick={() => fileInput.current?.click()} style={{ ...btnRow, color: 'var(--txt)' }}>Import Backup (.json)</button>
              {importError && <p role="alert" style={{ fontSize: 12, color: 'var(--red)', marginTop: 6, fontWeight: 600 }}>{importError}</p>}
            </Row>
            <Row label="Attendance Report">
              <button onClick={exportAttendance} style={{ ...btnRow, color: 'var(--blue)' }}>Export Attendance (.txt)</button>
            </Row>
            <Row label="Danger Zone" last>
              {!confirmClear ? (
                <button onClick={() => setConfirmClear(true)} style={{ ...btnRow, background: 'var(--red-d)', color: 'var(--red)', borderColor: 'rgba(255,92,92,.2)' }}>Clear All Data</button>
              ) : (
                <div>
                  <p style={{ fontSize: 13, color: 'var(--red)', marginBottom: 10, fontWeight: 600 }}>This deletes all players, sessions, matches and settings on this device. Are you sure?</p>
                  <div style={{ display: 'flex', gap: 8 }}>
                    <button onClick={() => setConfirmClear(false)} style={{ ...btnRow, flex: 1, color: 'var(--txt)' }}>Cancel</button>
                    <button onClick={() => repo.clearAll()} style={{ ...btnRow, flex: 1, background: 'var(--red)', color: '#fff', border: 'none' }}>Yes, Clear All</button>
                  </div>
                </div>
              )}
            </Row>
          </Section>

          <Section title="About">
            <div style={{ padding: '20px 16px', textAlign: 'center' }}>
              <div style={{ fontFamily: "'Space Grotesk',sans-serif", fontWeight: 800, fontSize: 24, marginBottom: 4 }}>Charter</div>
              <div style={{ fontSize: 13, color: 'var(--txt2)' }}>Run the session. Log the session. Know your squad.</div>
              <div style={{ fontSize: 11, color: 'var(--txt3)', marginTop: 8, fontFamily: mono }}>Version {__APP_VERSION__} &middot; Offline-first PWA &middot; Works without internet</div>
            </div>
          </Section>
        </div>
      </div>
    </div>
  )
}
