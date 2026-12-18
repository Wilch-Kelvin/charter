import { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { useData } from '../../app/useData'
import { sessionsFor } from '../../core/attendance'
import { formatDay } from '../../core/dates'
import { addToPlan, refFor } from '../../core/drills'
import type { Drill, DrillRef } from '../../core/schema'
import { repo } from '../../storage'
import { Sheet } from '../../ui/Modal'
import { AddSessionSheet } from './AddSessionSheet'
import { DrillBrowser } from './DrillPicker'

type Pick = { drill: Drill; source: DrillRef['source'] }

export function DrillsPage() {
  const { sessions } = useData()
  const navigate = useNavigate()
  const [pick, setPick] = useState<Pick | null>(null)
  const [creating, setCreating] = useState(false)
  const [notice, setNotice] = useState('')
  const planned = sessionsFor(sessions, 'planned')

  function close() {
    setPick(null)
    setCreating(false)
  }

  return (
    <>
      {notice && <button className="drill-notice" onClick={() => setNotice('')}>
        <span role="status">{notice}</span> ×
      </button>}
      <DrillBrowser standalone selectedIds={[]} onAdd={(drill, source) => {
        setNotice('')
        setPick({ drill, source })
        setCreating(planned.length === 0)
      }} />
      {pick && (creating
        ? <AddSessionSheet initialPlan={[refFor(pick.drill, pick.source)]} onClose={close} onSaved={() => navigate('/sessions')} />
        : <Sheet title="Add to session" onClose={close}>
            <p className="picked-name">{pick.drill.name}</p>
            <button className="btn-primary" onClick={() => setCreating(true)}>+ New session</button>
            {planned.map(session => {
              const added = session.drills.some(ref => ref.drill_id === pick.drill.id)
              const label = (session.theme || 'Session') + ' · ' + formatDay(session.date)
              return <button key={session.id} className="session-choice" disabled={added} onClick={() => {
                repo.updateSession(session.id, { drills: addToPlan(session.drills, pick.drill, pick.source) })
                setNotice('Added to ' + label)
                close()
              }}>
                <span>{label}</span>{added ? 'Added' : '+'}
              </button>
            })}
          </Sheet>)}
    </>
  )
}
