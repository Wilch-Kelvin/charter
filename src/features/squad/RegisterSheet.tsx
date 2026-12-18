import { useState } from 'react'
import { countStatus, initialRegister, registerTarget, toEntries } from '../../core/attendance'
import { formatDay, localToday } from '../../core/dates'
import { activeSquad } from '../../core/players'
import { useData } from '../../app/useData'
import { repo } from '../../storage'
import { FullScreen } from '../../ui/Modal'
import { RegisterList } from '../sessions/RegisterList'

/**
 * Quick "Take Register" from the Squad tab. Records into today's planned
 * session, or creates a "Training" session for today, so a register is never
 * silently thrown away.
 */
export function RegisterSheet({ onClose }: { onClose: () => void }) {
  const data = useData()
  const players = activeSquad(data.players)
  const today = localToday()
  // Decide the target once, when the sheet opens.
  const [target] = useState(() => registerTarget(data.sessions, today))
  const [register, setRegister] = useState(() => initialRegister(players, target?.attendance))

  function save() {
    const attendance = toEntries(register)
    if (target) {
      repo.updateSession(target.id, { attendance })
    } else {
      repo.addSession({
        date: today, theme: 'Training', location: data.settings.home_ground, duration_minutes: 60,
        drills: [], attendance, status: 'planned', post_session_notes: '',
      })
    }
    onClose()
  }

  const title = (
    <>
      <div className="mh-title">Take Register</div>
      <div style={{ fontSize: 12, color: 'var(--txt2)', marginTop: 2 }}>
        {countStatus(register, 'present') + countStatus(register, 'late')}/{players.length} here &middot;{' '}
        {target ? `${target.theme || 'Session'}, ${formatDay(target.date)}` : `New session today, ${formatDay(today)}`}
      </div>
    </>
  )

  return (
    <FullScreen
      title={title}
      onClose={onClose}
      footer={<button onClick={save} className="btn-primary" disabled={!players.length}>Save Register</button>}
    >
      <div className="mscroll" style={{ paddingTop: 12 }}>
        {players.length === 0
          ? <p style={{ color: 'var(--txt2)', textAlign: 'center', padding: 32, fontSize: 13 }}>Add players to your squad first.</p>
          : <RegisterList players={players} register={register} onChange={(id, s) => setRegister((r) => ({ ...r, [id]: s }))} />}
      </div>
    </FullScreen>
  )
}
