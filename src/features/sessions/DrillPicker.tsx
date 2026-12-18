import { useState } from 'react'
import { CATEGORY_CLASS, DRILL_LIBRARY, filterDrills } from '../../core/drills'
import { DRILL_CATEGORIES, type Drill, type DrillCategory, type DrillRef } from '../../core/schema'
import { useData } from '../../app/useData'
import { repo } from '../../storage'
import { Icon } from '../../ui/Icon'
import { FullScreen } from '../../ui/Modal'
import { AddDrillSheet } from './AddDrillSheet'

type OnAdd = (drill: Drill, source: DrillRef['source']) => void

function DrillRow({ drill, added, source, onAdd }: { drill: Drill; added: boolean; source: DrillRef['source']; onAdd: OnAdd }) {
  const [open, setOpen] = useState(false)
  const remove = () => { if (window.confirm(`Delete "${drill.name}"? Sessions that use it keep their copy.`)) repo.removeCustomDrill(drill.id) }

  return (
    <div className="drill-card">
      <div className="drill-summary">
      <button onClick={() => setOpen((o) => !o)} aria-expanded={open} style={{ width: '100%', background: 'none', border: 'none', padding: '12px 14px', textAlign: 'left', color: 'var(--txt)', cursor: 'pointer', fontFamily: 'inherit' }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: 6, flexWrap: 'wrap' }}>
          <span style={{ fontWeight: 600, fontSize: 14 }}>{drill.name}</span>
          {source === 'custom' && <span className="pill cat-custom" style={{ fontSize: 10 }}>Custom</span>}
          <Icon n={open ? "up" : "down"} s={14} />
        </div>
        <div style={{ display: 'flex', alignItems: 'center', gap: 8, marginTop: 5, flexWrap: 'wrap', fontSize: 12, color: 'var(--txt2)' }}>
          <span className={`pill ${CATEGORY_CLASS[drill.category]}`} style={{ fontSize: 10 }}>{drill.category}</span>
          <span style={{ display: 'flex', alignItems: 'center', gap: 3 }}><Icon n="clock" s={12} /> {drill.duration_minutes} min</span>
          <span style={{ display: 'flex', alignItems: 'center', gap: 3 }}><Icon n="users" s={12} /> {drill.players_needed}</span>
        </div>
      </button>
      <button className="quick-add" disabled={added} aria-label={added ? `Added ${drill.name}` : `Add ${drill.name} to session`} onClick={() => onAdd(drill, source)}>
        <Icon n={added ? 'check' : 'plus'} s={20} />
      </button>
      </div>
      {open && (
        <div style={{ padding: '0 14px 14px', borderTop: '1px solid var(--border2)' }}>
          <div style={{ display: 'flex', gap: 8, marginTop: 12 }}>
            {added
              ? <div style={{ flex: 1, padding: 10, background: 'var(--lime-d)', border: '1px solid var(--lime)', borderRadius: 8, textAlign: 'center', color: 'var(--lime)', fontSize: 14, fontWeight: 600 }}>Added</div>
              : <button className="btn-primary" style={{ flex: 1, padding: 10, fontSize: 14 }} onClick={() => onAdd(drill, source)}>Add to Session</button>}
            {source === 'custom' && <button aria-label="Delete drill" onClick={remove} style={{ padding: '10px 12px', background: 'var(--red-d)', border: '1px solid rgba(255,92,92,.3)', color: 'var(--red)', borderRadius: 8, cursor: 'pointer' }}><Icon n="trash" s={16} /></button>}
          </div>
          {drill.description && <p style={{ fontSize: 13, color: 'var(--txt2)', marginTop: 10, lineHeight: 1.5 }}>{drill.description}</p>}
          {drill.coaching_points && (<><div className="section-label" style={{ marginTop: 10, marginBottom: 4 }}>Coaching Points</div><p style={{ fontSize: 13, lineHeight: 1.5 }}>{drill.coaching_points}</p></>)}
          {drill.equipment && (<><div className="section-label" style={{ marginTop: 10, marginBottom: 4 }}>Equipment</div><p style={{ fontSize: 13, color: 'var(--txt2)' }}>{drill.equipment}</p></>)}
        </div>
      )}
    </div>
  )
}

/** Full-screen drill browser: the 70-drill library plus the coach's own drills. */
interface BrowserProps {
  selectedIds: readonly string[]
  onAdd: OnAdd
}

export function DrillPicker({ onClose, ...props }: BrowserProps & { onClose: () => void }) {
  return <FullScreen title="Add Drills" onClose={onClose}><DrillBrowser {...props} /></FullScreen>
}

export function DrillBrowser({ selectedIds, onAdd, standalone = false }: BrowserProps & { standalone?: boolean }) {
  const { customDrills } = useData()
  const [tab, setTab] = useState<'library' | 'custom'>('library')
  const [search, setSearch] = useState('')
  const [category, setCategory] = useState<DrillCategory | 'All'>('All')
  const [creating, setCreating] = useState(false)

  const drills = tab === 'library' ? filterDrills(DRILL_LIBRARY, search, category) : filterDrills(customDrills, search, 'All')

  return (
    <>
      <div className="drill-scroll">
        <div className="drill-tools">
          <div className="drill-heading">
            {standalone ? <h1 className="pt">Drills</h1> : <span className="section-label">Browse</span>}
            <button className="btn-sec" onClick={() => setCreating(true)}>+ Create drill</button>
          </div>
          <div className="tabs" role="group" aria-label="Drill source" style={{ margin: '0 0 10px' }}>
            {(['library', 'custom'] as const).map((t) => (
              <button key={t} aria-pressed={tab === t} className={`tb ${tab === t ? 'active' : ''}`} onClick={() => setTab(t)}>{t === 'library' ? 'Library' : 'My Drills'}</button>
            ))}
          </div>
          <div className="sbar" style={{ margin: 0 }}>
            <Icon n="search" s={15} c="var(--txt3)" />
            <input className="sinp" type="search" value={search} onChange={(e) => setSearch(e.target.value)} placeholder="Search drills..." aria-label="Search drills" />
          </div>
          {tab === 'library' && (
            <div style={{ display: 'flex', gap: 6, overflowX: 'auto', paddingBottom: 4, marginTop: 8, scrollbarWidth: 'none' }}>
              {(['All', ...DRILL_CATEGORIES] as const).map((c) => (
                <button key={c} className={`chip${category === c ? ' active' : ''}`} aria-pressed={category === c} onClick={() => setCategory(c)}>{c}</button>
              ))}
            </div>
          )}
        </div>
        <div className="drill-list">
          <span role="status" className="section-label">{drills.length} {drills.length === 1 ? 'drill' : 'drills'}</span>
          {drills.length === 0 && (
            <div style={{ textAlign: 'center', color: 'var(--txt2)', padding: 32, fontSize: 13 }}>
              {tab === 'custom' && !search ? 'No custom drills yet. Create your first one above.' : <button className="btn-sec" onClick={() => { setSearch(''); setCategory('All') }}>Clear filters</button>}
            </div>
          )}
          {drills.map((d) => <DrillRow key={d.id} drill={d} source={tab} added={selectedIds.includes(d.id)} onAdd={onAdd} />)}
        </div>
      </div>
      {creating && <AddDrillSheet onClose={() => setCreating(false)} onSaved={(d) => {
        setSearch('')
        setTab('custom')
        if (!standalone) onAdd(d, 'custom')
      }} />}
    </>
  )
}
