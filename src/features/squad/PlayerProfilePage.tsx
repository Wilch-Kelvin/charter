import { useState } from 'react'
import { Navigate, useNavigate, useParams } from 'react-router-dom'
import { recordedSessions, statusIn, summarise } from '../../core/attendance'
import { findLive, live } from '../../core/collections'
import { byDayDesc, formatDay } from '../../core/dates'
import { appearanceOf, countFor, playerMatches, playerTotals, resultOf } from '../../core/matches'
import { fullName, isValidPlayer, type PlayerInput } from '../../core/players'
import { POSITIONS, type Player } from '../../core/schema'
import { useData } from '../../app/useData'
import { repo } from '../../storage'
import { BottomNav } from '../../ui/BottomNav'
import { Icon } from '../../ui/Icon'
import { Choice, Field, Group } from '../../ui/Modal'

type Tab = 'info' | 'attendance' | 'matches'
const STATUS_CLASS = { present: 'badge-defending', absent: 'badge-shooting', late: 'badge-warmup' } as const
const RESULT_COLOR = { W: 'var(--lime)', D: 'var(--amber)', L: 'var(--red)' } as const
const display = "'Space Grotesk',sans-serif"
const mono = "'IBM Plex Mono',monospace"

/** Route wrapper: an unknown or removed player goes back to the squad. */
export function PlayerProfilePage() {
  const { id = '' } = useParams()
  const { players } = useData()
  const player = findLive(players, id)
  if (!player) return <Navigate to="/squad" replace />
  // key resets the form when moving between players.
  return <PlayerProfile key={player.id} player={player} />
}

function PlayerProfile({ player }: { player: Player }) {
  const navigate = useNavigate()
  const { sessions, matches } = useData()
  const [tab, setTab] = useState<Tab>('info')
  const [form, setForm] = useState<PlayerInput>(player)
  const [saved, setSaved] = useState(false)
  const set = <K extends keyof PlayerInput>(key: K, value: PlayerInput[K]) => { setForm((f) => ({ ...f, [key]: value })); setSaved(false) }

  function save() {
    if (!isValidPlayer(form)) return
    repo.updatePlayer(player.id, form)
    setSaved(true)
    setTimeout(() => setSaved(false), 2000)
  }

  function remove() {
    if (!window.confirm(`Remove ${fullName(player)} from the squad? Their past registers and match stats are kept.`)) return
    repo.removePlayer(player.id)
    navigate('/squad')
  }

  const att = summarise(sessions, player.id)
  const history = [...recordedSessions(sessions, player.id), ...live(sessions).filter((s) => s.status === 'planned' && statusIn(s, player.id))].sort(byDayDesc)
  const totals = playerTotals(matches, player.id)
  const games = playerMatches(matches, player.id)
  const attColor = att.rate === null ? 'var(--txt3)' : att.rate >= 80 ? 'var(--lime)' : att.rate >= 60 ? 'var(--amber)' : 'var(--red)'

  return (
    <div style={{ display: 'flex', flexDirection: 'column', height: '100dvh', background: 'var(--bg)' }}>
      <div className="ph" style={{ paddingBottom: 0 }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: 12, marginBottom: 16 }}>
          <button onClick={() => navigate('/squad')} className="back-btn" aria-label="Back to squad"><Icon n="back" s={18} /></button>
          <div style={{ flex: 1, minWidth: 0 }}>
            <h1 style={{ fontFamily: display, fontWeight: 700, fontSize: 18 }}>{fullName(player)}</h1>
            <div style={{ fontSize: 12, color: 'var(--txt2)' }}>#{player.number || '-'} &middot; {player.position}{player.status === 'inactive' ? ' · Inactive' : ''}</div>
          </div>
          {tab === 'info' && (
            <button onClick={save} disabled={!isValidPlayer(form)} style={{ padding: '7px 16px', background: saved ? 'var(--bg3)' : 'var(--lime)', color: saved ? 'var(--lime)' : '#0e0e10', fontWeight: 700, fontSize: 13, border: 'none', borderRadius: 8, cursor: 'pointer', fontFamily: 'inherit', transition: 'all .2s' }}>
              {saved ? 'Saved!' : 'Save'}
            </button>
          )}
        </div>
        <div role="tablist" style={{ display: 'flex', borderBottom: '1px solid var(--border2)' }}>
          {(['info', 'attendance', 'matches'] as const).map((t) => (
            <button key={t} role="tab" aria-selected={tab === t} onClick={() => setTab(t)} style={{ padding: '8px 14px', background: 'none', border: 'none', borderBottom: `2px solid ${tab === t ? 'var(--lime)' : 'transparent'}`, color: tab === t ? 'var(--txt)' : 'var(--txt3)', fontWeight: tab === t ? 600 : 400, fontSize: 13, cursor: 'pointer', fontFamily: mono, textTransform: 'uppercase', letterSpacing: '.3px', marginBottom: -1 }}>
              {t}
            </button>
          ))}
        </div>
      </div>

      <div className="page-content" style={{ paddingTop: 16 }}>
        <div style={{ padding: '0 20px' }}>
          {tab === 'info' && (
            <div>
              <div style={{ display: 'flex', gap: 10 }}>
                <Field label="First Name" style={{ flex: 1 }}><input className="inp" value={form.first_name} onChange={(e) => set('first_name', e.target.value)} /></Field>
                <Field label="Last Name" style={{ flex: 1 }}><input className="inp" value={form.last_name} onChange={(e) => set('last_name', e.target.value)} /></Field>
              </div>
              <div style={{ display: 'flex', gap: 10, alignItems: 'flex-start' }}>
                <Field label="# Kit" style={{ width: 80 }}><input className="inp" inputMode="numeric" value={form.number} onChange={(e) => set('number', e.target.value)} /></Field>
                <Group label="Position" style={{ flex: 1 }}><Choice options={POSITIONS} value={form.position} onChange={(v) => set('position', v)} /></Group>
              </div>
              <Field label="Date of Birth"><input className="inp" type="date" value={form.dob} onChange={(e) => set('dob', e.target.value)} /></Field>
              <Group label="Status">
                <Choice options={['active', 'inactive'] as const} value={form.status} onChange={(v) => set('status', v)} label={(v) => (v === 'active' ? 'Active' : 'Inactive')} />
              </Group>
              <div style={{ height: 1, background: 'var(--border2)', margin: '4px 0 12px' }} />
              <Field label="Parent / Guardian"><input className="inp" value={form.parent_name} onChange={(e) => set('parent_name', e.target.value)} placeholder="Full name" /></Field>
              <Field label="Phone"><input className="inp" type="tel" value={form.parent_phone} onChange={(e) => set('parent_phone', e.target.value)} placeholder="555-0100" /></Field>
              <Field label="Email"><input className="inp" type="email" value={form.parent_email} onChange={(e) => set('parent_email', e.target.value)} placeholder="parent@email.com" /></Field>
              <Field label="Medical Notes"><textarea className="inp" value={form.medical_notes} onChange={(e) => set('medical_notes', e.target.value)} placeholder="Allergies, conditions, medications..." /></Field>
              <button onClick={remove} className="danger-btn" style={{ marginTop: 4 }}>Remove Player</button>
            </div>
          )}

          {tab === 'attendance' && (
            <div>
              <div style={{ display: 'flex', gap: 8, marginBottom: 16 }}>
                <div className="sc-stat"><div className="sc-val" style={{ color: attColor }}>{att.rate === null ? '-' : `${att.rate}%`}</div><div className="sc-lbl">Attended</div></div>
                <div className="sc-stat"><div className="sc-val">{att.present}</div><div className="sc-lbl">Present</div></div>
                <div className="sc-stat"><div className="sc-val">{att.late}</div><div className="sc-lbl">Late</div></div>
                <div className="sc-stat"><div className="sc-val">{att.recorded}</div><div className="sc-lbl">Sessions</div></div>
              </div>
              {history.length === 0 && <div style={{ color: 'var(--txt2)', textAlign: 'center', padding: 32, fontSize: 13 }}>No sessions recorded yet.</div>}
              {history.length > 0 && (
                <div className="card">
                  {history.map((s) => {
                    const status = statusIn(s, player.id)
                    return (
                      <div key={s.id} className="row" style={{ cursor: 'default' }}>
                        <div style={{ flex: 1 }}>
                          <div style={{ fontWeight: 500, fontSize: 14 }}>{s.theme || 'Session'}</div>
                          <div style={{ fontSize: 12, color: 'var(--txt3)', marginTop: 2 }}>{formatDay(s.date, true)}{s.status === 'planned' ? ' · not marked done' : ''}</div>
                        </div>
                        {status && <span className={`badge ${STATUS_CLASS[status]}`}>{status}</span>}
                      </div>
                    )
                  })}
                </div>
              )}
            </div>
          )}

          {tab === 'matches' && (
            <div>
              <div style={{ display: 'flex', gap: 8, marginBottom: 16 }}>
                <div className="sc-stat"><div className="sc-val">{totals.appearances}</div><div className="sc-lbl">Apps</div></div>
                <div className="sc-stat"><div className="sc-val">{totals.starts}</div><div className="sc-lbl">Starts</div></div>
                <div className="sc-stat"><div className="sc-val" style={{ color: 'var(--lime)' }}>{totals.goals}</div><div className="sc-lbl">Goals</div></div>
                <div className="sc-stat"><div className="sc-val" style={{ color: 'var(--blue)' }}>{totals.assists}</div><div className="sc-lbl">Assists</div></div>
              </div>
              {games.length === 0 && <div style={{ color: 'var(--txt2)', textAlign: 'center', padding: 32, fontSize: 13 }}>No matches recorded yet.</div>}
              {games.length > 0 && (
                <div className="card">
                  {games.map((m) => {
                    const g = countFor(m.goals, player.id)
                    const a = countFor(m.assists, player.id)
                    const app = appearanceOf(m, player.id)
                    return (
                      <div key={m.id} className="row" style={{ cursor: 'default' }}>
                        <div style={{ flex: 1 }}>
                          <div style={{ fontWeight: 500, fontSize: 14 }}>vs {m.opponent}</div>
                          <div style={{ fontSize: 12, color: 'var(--txt3)', marginTop: 2, display: 'flex', gap: 6, flexWrap: 'wrap', alignItems: 'center' }}>
                            <span>{formatDay(m.date, true)}</span>
                            {g > 0 && <span className="badge badge-defending">{g}G</span>}
                            {a > 0 && <span className="badge badge-passing">{a}A</span>}
                            {app && <span className="badge badge-cooldown">{app}</span>}
                          </div>
                        </div>
                        <div style={{ fontFamily: display, fontWeight: 700, fontSize: 16, color: RESULT_COLOR[resultOf(m)] }}>{m.our_score}-{m.their_score}</div>
                      </div>
                    )
                  })}
                </div>
              )}
            </div>
          )}
        </div>
      </div>

      <BottomNav />
    </div>
  )
}
