import { ATTENDANCE_STATUSES, type AttendanceStatus, type Player } from '../../core/schema'
import { fullName } from '../../core/players'
import { Icon } from '../../ui/Icon'

const COLOR: Record<AttendanceStatus, string> = { present: 'var(--lime)', late: 'var(--amber)', absent: 'var(--red)' }
const LABEL: Record<AttendanceStatus, string> = { present: 'Present', late: 'Late', absent: 'Absent' }

interface RegisterListProps {
  players: readonly Player[]
  register: Readonly<Record<string, AttendanceStatus>>
  onChange: (playerId: string, status: AttendanceStatus) => void
}

/** Present / Late / Absent for each player. Used by the quick register and by a session's attendance. */
export function RegisterList({ players, register, onChange }: RegisterListProps) {
  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
      {players.map((p) => {
        const current = register[p.id] ?? 'present'
        return (
          <div key={p.id} style={{ background: 'var(--bg2)', border: '1px solid var(--border2)', borderRadius: 10, padding: '12px 14px' }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: 10, marginBottom: 10 }}>
              <div style={{ width: 32, height: 32, borderRadius: '50%', background: 'var(--lime)', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 12, fontWeight: 700, color: '#0e0e10', flexShrink: 0 }}>
                {p.number || '?'}
              </div>
              <span style={{ fontWeight: 600, fontSize: 14 }}>{fullName(p)}</span>
              {p.medical_notes && <span title={p.medical_notes}><Icon n="warn" s={13} c="var(--red)" /></span>}
            </div>
            <div role="radiogroup" aria-label={`${fullName(p)} attendance`} style={{ display: 'flex', gap: 6 }}>
              {ATTENDANCE_STATUSES.map((s) => {
                const on = current === s
                return (
                  <button
                    key={s}
                    role="radio"
                    aria-checked={on}
                    onClick={() => onChange(p.id, s)}
                    style={{
                      flex: 1, padding: '8px 4px', borderRadius: 7, fontSize: 12, cursor: 'pointer', fontFamily: 'inherit', transition: 'all .15s',
                      background: on ? COLOR[s] : 'var(--bg3)',
                      color: on ? (s === 'present' ? '#0e0e10' : '#fff') : 'var(--txt2)',
                      border: `1px solid ${on ? COLOR[s] : 'var(--border)'}`,
                      fontWeight: on ? 700 : 400,
                    }}
                  >
                    {LABEL[s]}
                  </button>
                )
              })}
            </div>
          </div>
        )
      })}
    </div>
  )
}
