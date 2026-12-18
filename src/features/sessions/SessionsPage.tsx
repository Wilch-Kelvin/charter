import { useState } from 'react'
import { sessionsFor } from '../../core/attendance'
import { formatDay } from '../../core/dates'
import type { Session } from '../../core/schema'
import { useData } from '../../app/useData'
import { Icon } from '../../ui/Icon'
import { EmptyState } from '../../ui/Modal'
import { AddSessionSheet } from './AddSessionSheet'
import { SessionDetail } from './SessionDetail'

type Tab = Session['status']

function SessionCard({ session, onOpen }: { session: Session; onOpen: () => void }) {
  const done = session.status === 'done'
  const here = session.attendance.filter((a) => a.status !== 'absent').length
  return (
    <button onClick={onOpen} style={{ width: '100%', background: 'var(--bg2)', border: '1px solid var(--border2)', borderRadius: 12, padding: '14px 16px', textAlign: 'left', cursor: 'pointer', fontFamily: 'inherit', color: 'inherit' }}>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: 8 }}>
        <div>
          <div style={{ fontFamily: "'Space Grotesk',sans-serif", fontWeight: 700, fontSize: 15 }}>{session.theme || 'Session'}</div>
          <div style={{ fontSize: 12, color: 'var(--txt2)', marginTop: 2 }}>{formatDay(session.date)}</div>
        </div>
        <span className="badge" style={{ background: done ? 'var(--lime-d)' : 'var(--blue-d)', color: done ? 'var(--lime)' : 'var(--blue)' }}>{done ? 'Done' : 'Planned'}</span>
      </div>
      <div style={{ display: 'flex', gap: 6, flexWrap: 'wrap' }}>
        {session.location && <span className="badge badge-cooldown">{session.location}</span>}
        {session.drills.length > 0 && <span className="badge badge-cooldown">{session.drills.length} drills</span>}
        {session.attendance.length > 0 && <span className="badge badge-cooldown">{here}/{session.attendance.length} attended</span>}
        {session.duration_minutes > 0 && <span className="badge badge-cooldown">{session.duration_minutes} min</span>}
      </div>
    </button>
  )
}

export function SessionsPage() {
  const { sessions } = useData()
  const [tab, setTab] = useState<Tab>('planned')
  const [adding, setAdding] = useState(false)
  const [openId, setOpenId] = useState<string | null>(null)
  const planned = sessionsFor(sessions, 'planned')
  const done = sessionsFor(sessions, 'done')
  const list = tab === 'planned' ? planned : done

  return (
    <div className="screen-fixed">
      <div className="ph" style={{ paddingBottom: 8 }}>
        <h1 className="pt">Sessions</h1>
        <div className="ps">{planned.length} upcoming &middot; {done.length} done</div>
      </div>
      <div className="tabs" role="tablist">
        <button role="tab" aria-selected={tab === 'planned'} className={`tb ${tab === 'planned' ? 'active' : ''}`} onClick={() => setTab('planned')}>Planned ({planned.length})</button>
        <button role="tab" aria-selected={tab === 'done'} className={`tb ${tab === 'done' ? 'active' : ''}`} onClick={() => setTab('done')}>Done ({done.length})</button>
      </div>
      <div className="page-content">
        <div style={{ padding: '0 20px', display: 'flex', flexDirection: 'column', gap: 8 }}>
          {list.length === 0 && <EmptyState title={`No ${tab} sessions`} hint={tab === 'planned' ? 'Plan your next practice with the + button.' : 'Completed sessions will appear here.'} />}
          {list.map((s) => <SessionCard key={s.id} session={s} onOpen={() => setOpenId(s.id)} />)}
        </div>
      </div>
      <button className="fab" aria-label="Plan session" onClick={() => setAdding(true)}><Icon n="plus" s={22} c="#0e0e10" /></button>
      {adding && <AddSessionSheet onClose={() => setAdding(false)} />}
      {openId && <SessionDetail key={openId} sessionId={openId} onClose={() => setOpenId(null)} />}
    </div>
  )
}
