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
    <div style={{ background: 'var(--bg2)', border: '1px solid var(--border2)', borderRadius: 10, overflow: 'hidden', flexShrink: 0 }}>
      <button onClick={() => setOpen((o) => !o)} aria-expanded={open} style={{ width: '100%', background: 'none', border: 'none', padding: '12px 14px', textAlign: 'left', color: 'var(--txt)', cursor: 'pointer', fontFamily: 'inherit' }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: 6, flexWrap: 'wrap' }}>
          <span style={{ fontWeight: 600, fontSize: 14 }}>{drill.name}</span>
          {source === 'custom' && <span className="pill cat-custom" style={{ fontSize: 10 }}>Custom</span>}
          {added && <Icon n="check" s={14} c="var(--lime)" />}
        </div>
        <div style={{ display: 'flex', alignItems: 'center', gap: 8, marginTop: 5, flexWrap: 'wrap', fontSize: 12, color: 'var(--txt2)' }}>
          <span className={`pill ${CATEGORY_CLASS[drill.category]}`} style={{ fontSize: 10 }}>{drill.category}</span>
          <span style={{ display: 'flex', alignItems: 'center', gap: 3 }}><Icon n="clock" s={12} /> {drill.duration_minutes} min</span>
          <span style={{ display: 'flex', alignItems: 'center', gap: 3 }}><Icon n="users" s={12} /> {drill.players_needed}</span>
        </div>
      </button>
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
export function DrillPicker({ selectedIds, onAdd, onClose }: { selectedIds: readonly string[]; onAdd: OnAdd; onClose: () => void }) {
  const { customDrills } = useData()
  const [tab, setTab] = useState<'library' | 'custom'>('library')
  const [search, setSearch] = useState('')
  const [category, setCategory] = useState<DrillCategory | 'All'>('All')
  const [creating, setCreating] = useState(false)

  const drills = tab === 'library' ? filterDrills(DRILL_LIBRARY, search, category) : filterDrills(customDrills, search, 'All')

  return (
    <>
      <FullScreen title="Add Drills" onClose={onClose}>
        <div style={{ padding: '10px 16px', flexShrink: 0, borderBottom: '1px solid var(--border2)' }}>
          <div className="tabs" role="tablist" style={{ margin: '0 0 10px' }}>
            {(['library', 'custom'] as const).map((t) => (
              <button key={t} role="tab" aria-selected={tab === t} className={`tb ${tab === t ? 'active' : ''}`} onClick={() => setTab(t)}>{t === 'library' ? 'Library' : 'My Drills'}</button>
            ))}
          </div>
          <div className="sbar" style={{ margin: 0 }}>
            <Icon n="search" s={15} c="var(--txt3)" />
            <input className="sinp" value={search} onChange={(e) => setSearch(e.target.value)} placeholder="Search drills..." aria-label="Search drills" />
          </div>
          {tab === 'library' && (
            <div style={{ display: 'flex', gap: 6, overflowX: 'auto', paddingBottom: 4, marginTop: 8, scrollbarWidth: 'none' }}>
              {(['All', ...DRILL_CATEGORIES] as const).map((c) => (
                <button key={c} className={`chip${category === c ? ' active' : ''}`} aria-pressed={category === c} onClick={() => setCategory(c)}>{c}</button>
              ))}
            </div>
          )}
        </div>
        <div className="mscroll" style={{ padding: '10px 16px 80px', display: 'flex', flexDirection: 'column', gap: 8 }}>
          {drills.length === 0 && (
            <div style={{ textAlign: 'center', color: 'var(--txt2)', padding: 32, fontSize: 13 }}>
              {tab === 'custom' && !search ? 'No custom drills yet. Create your first one below.' : 'No drills found'}
            </div>
          )}
          {drills.map((d) => <DrillRow key={d.id} drill={d} source={tab} added={selectedIds.includes(d.id)} onAdd={onAdd} />)}
        </div>
        <button onClick={() => setCreating(true)} style={{ position: 'absolute', bottom: 'calc(16px + env(safe-area-inset-bottom, 0px))', right: 16, padding: '11px 18px', background: 'var(--amber)', color: '#0e0e10', fontWeight: 700, fontSize: 14, borderRadius: 999, border: 'none', cursor: 'pointer', boxShadow: '0 4px 16px rgba(255,184,63,.35)' }}>
          + Create Drill
        </button>
      </FullScreen>
      {creating && <AddDrillSheet onClose={() => setCreating(false)} onSaved={(d) => { setTab('custom'); onAdd(d, 'custom') }} />}
    </>
  )
}
