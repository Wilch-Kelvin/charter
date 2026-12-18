import { useState } from 'react'
import { initialRegister, toEntries } from '../../core/attendance'
import { findLive } from '../../core/collections'
import { formatDay } from '../../core/dates'
import { addToPlan } from '../../core/drills'
import { activeSquad } from '../../core/players'
import type { DrillRef, Session } from '../../core/schema'
import { useData } from '../../app/useData'
import { repo } from '../../storage'
import { FullScreen } from '../../ui/Modal'
import { DrillPicker } from './DrillPicker'
import { DrillPlan } from './DrillPlan'
import { RegisterList } from './RegisterList'

const STATUS_CLASS = { present: 'badge-defending', absent: 'badge-shooting', late: 'badge-warmup' } as const

function AttendanceEditor({ session, onDone }: { session: Session; onDone: () => void }) {
  const { players } = useData()
  // Everyone active now, plus anyone already on this register.
  const squad = activeSquad(players)
  const others = players.filter((p) => !squad.includes(p) && session.attendance.some((a) => a.player_id === p.id))
  const list = [...squad, ...others]
  const [register, setRegister] = useState(() => initialRegister(list, session.attendance))

  return (
    <FullScreen
      title="Attendance"
      onClose={onDone}
      footer={<button className="btn-primary" onClick={() => { repo.updateSession(session.id, { attendance: toEntries(register) }); onDone() }}>Save Attendance</button>}
    >
      <div className="mscroll" style={{ paddingTop: 12 }}>
        <RegisterList players={list} register={register} onChange={(id, s) => setRegister((r) => ({ ...r, [id]: s }))} />
      </div>
    </FullScreen>
  )
}

export function SessionDetail({ sessionId, onClose }: { sessionId: string; onClose: () => void }) {
  const { sessions, players, customDrills } = useData()
  const session = findLive(sessions, sessionId)
  const [notes, setNotes] = useState(session?.post_session_notes ?? '')
  const [mode, setMode] = useState<'view' | 'attendance' | 'pick'>('view')
  const [running, setRunning] = useState(false)
  const [checked, setChecked] = useState<number[]>([])

  if (!session) return null
  const planned = session.status === 'planned'
  const setPlan = (drills: DrillRef[]) => repo.updateSession(session.id, { drills })
  const here = session.attendance.filter((a) => a.status !== 'absent').length
  const attSummary = session.attendance.length ? `${here}/${session.attendance.length} attended` : 'No register taken'

  function remove() {
    if (!session || !window.confirm('Delete this session?')) return
    repo.removeSession(session.id)
    onClose()
  }

  if (mode === 'attendance') return <AttendanceEditor session={session} onDone={() => setMode('view')} />

  const title = (
    <>
      <div className="mh-title">{session.theme || 'Session'}</div>
      <div style={{ fontSize: 12, color: 'var(--txt2)' }}>{formatDay(session.date)}</div>
    </>
  )
  const badge = (
    <span className="badge" style={{ background: planned ? 'var(--blue-d)' : 'var(--lime-d)', color: planned ? 'var(--blue)' : 'var(--lime)' }}>
      {planned ? 'Planned' : 'Done'}
    </span>
  )

  return (
    <>
      <FullScreen title={title} aside={badge} onClose={onClose} back>
        <div className="mscroll" style={{ paddingTop: 14 }}>
          <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap', paddingBottom: 16, marginBottom: 16, borderBottom: '1px solid var(--border2)' }}>
            {session.location && <span className="badge badge-cooldown">{session.location}</span>}
            {session.duration_minutes > 0 && <span className="badge badge-cooldown">{session.duration_minutes} min</span>}
            <span className="badge badge-cooldown">{attSummary}</span>
          </div>

          <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: 12 }}>
            <span className="lbl" style={{ margin: 0 }}>Drills ({session.drills.length})</span>
            {planned && !running && <button className="link-btn" onClick={() => setMode('pick')}>+ Add</button>}
          </div>
          {session.drills.length === 0
            ? <div style={{ textAlign: 'center', padding: 16, color: 'var(--txt3)', fontSize: 13, marginBottom: 16 }}>No drills planned</div>
            : (
              <div style={{ marginBottom: 20 }}>
                <DrillPlan
                  plan={session.drills}
                  customDrills={customDrills}
                  onChange={planned && !running ? setPlan : undefined}
                  checked={running ? checked : undefined}
                  onToggle={running ? (i) => setChecked((c) => (c.includes(i) ? c.filter((x) => x !== i) : [...c, i])) : undefined}
                />
              </div>
            )}

          {session.attendance.length > 0 && (
            <div style={{ marginBottom: 20 }}>
              <span className="lbl">Attendance</span>
              <div style={{ display: 'flex', flexWrap: 'wrap', gap: 6 }}>
                {session.attendance.map((a) => {
                  const p = players.find((pl) => pl.id === a.player_id)
                  return p ? <span key={a.player_id} className={`badge ${STATUS_CLASS[a.status]}`}>#{p.number} {p.first_name}</span> : null
                })}
              </div>
            </div>
          )}

          <label style={{ display: 'block', marginBottom: 20 }}>
            <span className="lbl">Post-Session Notes</span>
            <textarea className="inp" value={notes} onChange={(e) => setNotes(e.target.value)} onBlur={() => repo.updateSession(session.id, { post_session_notes: notes })} placeholder="How did it go? What to improve?" />
          </label>

          <div style={{ display: 'flex', flexDirection: 'column', gap: 8, marginBottom: 12 }}>
            <button className="ghost-btn" onClick={() => setMode('attendance')}>{session.attendance.length ? 'Edit Attendance' : 'Take Attendance'}</button>
            {planned && (
              <>
                <button className="ghost-btn" onClick={() => setRunning((r) => !r)} style={{ background: running ? 'var(--blue-d)' : undefined, color: 'var(--blue)', borderColor: 'var(--blue)' }}>
                  {running ? 'Stop Drill Run' : 'Run Session'}
                </button>
                <button className="btn-primary" onClick={() => { repo.updateSession(session.id, { status: 'done', post_session_notes: notes }); onClose() }}>Mark as Done</button>
              </>
            )}
            {!planned && <button className="ghost-btn" onClick={() => repo.updateSession(session.id, { status: 'planned' })}>Reopen Session</button>}
          </div>
          <button className="danger-btn" onClick={remove}>Delete Session</button>
        </div>
      </FullScreen>
      {mode === 'pick' && (
        <DrillPicker selectedIds={session.drills.map((d) => d.drill_id)} onAdd={(d, source) => setPlan(addToPlan(session.drills, d, source))} onClose={() => setMode('view')} />
      )}
    </>
  )
}
