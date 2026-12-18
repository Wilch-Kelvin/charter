import { useState } from 'react'
import { localToday } from '../../core/dates'
import { appearanceOf, countFor, isValidMatch, setCount, toggleAppearance, unassignedGoals } from '../../core/matches'
import { activeSquad, fullName } from '../../core/players'
import { COMPETITIONS, type AppearanceKind, type Match } from '../../core/schema'
import { useData } from '../../app/useData'
import type { MatchInput } from '../../storage/repository'
import { repo } from '../../storage'
import { Choice, Field, Group, Sheet } from '../../ui/Modal'

const mono = "'IBM Plex Mono',monospace"
const capital = (s: string) => s.charAt(0).toUpperCase() + s.slice(1)

function Stepper({ value, onChange, label, small = false }: { value: number; onChange: (n: number) => void; label: string; small?: boolean }) {
  const pad = small ? '4px 10px' : '10px 18px'
  return (
    <div aria-label={label} role="group" style={{ display: 'flex', alignItems: 'center', background: 'var(--bg3)', border: '1px solid var(--border)', borderRadius: 8, overflow: 'hidden' }}>
      <button aria-label={`${label} minus one`} onClick={() => onChange(Math.max(0, value - 1))} style={{ padding: pad, background: 'none', border: 'none', color: 'var(--txt)', fontSize: small ? 14 : 20, cursor: 'pointer' }}>-</button>
      <span style={{ minWidth: small ? 18 : 36, textAlign: 'center', fontWeight: 700, fontSize: small ? 13 : 18, fontFamily: "'Space Grotesk',sans-serif" }}>{value}</span>
      <button aria-label={`${label} plus one`} onClick={() => onChange(value + 1)} style={{ padding: pad, background: 'none', border: 'none', color: 'var(--txt)', fontSize: small ? 14 : 20, cursor: 'pointer' }}>+</button>
    </div>
  )
}

const KIND_COLOR: Record<Exclude<AppearanceKind, 'dnp'>, string> = { started: 'var(--lime)', sub: 'var(--amber)' }

function emptyMatch(): MatchInput {
  return { date: localToday(), opponent: '', home_away: 'home', competition: 'league', our_score: 0, their_score: 0, appearances: [], goals: [], assists: [], match_notes: '' }
}

/** Add a match, or edit one when `match` is given. */
export function MatchSheet({ match, onClose }: { match?: Match; onClose: () => void }) {
  const { players } = useData()
  const squad = activeSquad(players)
  // Players who are no longer active but already on this match sheet stay editable.
  const extra = match ? players.filter((p) => !squad.includes(p) && match.appearances.some((a) => a.player_id === p.id)) : []
  const sheetPlayers = [...squad, ...extra]
  const [form, setForm] = useState<MatchInput>(match ?? emptyMatch)
  const set = <K extends keyof MatchInput>(key: K, value: MatchInput[K]) => setForm((f) => ({ ...f, [key]: value }))
  const valid = isValidMatch(form)
  const missing = unassignedGoals(form)

  function save() {
    if (!valid) return
    const data = { ...form, opponent: form.opponent.trim() }
    if (match) repo.updateMatch(match.id, data)
    else repo.addMatch(data)
    onClose()
  }

  function remove() {
    if (!match || !window.confirm(`Delete the match against ${match.opponent}?`)) return
    repo.removeMatch(match.id)
    onClose()
  }

  return (
    <Sheet title={match ? 'Edit Match' : 'New Match'} onClose={onClose}>
      <div style={{ display: 'flex', gap: 10 }}>
        <Field label="Date" style={{ flex: 1 }}><input className="inp" type="date" value={form.date} onChange={(e) => set('date', e.target.value)} /></Field>
        <Group label="Venue" style={{ flex: 1 }}><Choice options={['home', 'away'] as const} value={form.home_away} onChange={(v) => set('home_away', v)} label={capital} /></Group>
      </div>
      <Field label="Opponent"><input className="inp" value={form.opponent} onChange={(e) => set('opponent', e.target.value)} placeholder="Team name" /></Field>
      <Group label="Competition"><Choice options={COMPETITIONS} value={form.competition} onChange={(v) => set('competition', v)} label={capital} /></Group>
      <Group label="Score (us - them)" style={{ marginBottom: 16 }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: 12, justifyContent: 'center' }}>
          <Stepper label="Our score" value={form.our_score} onChange={(v) => set('our_score', v)} />
          <span style={{ fontFamily: mono, color: 'var(--txt3)', fontSize: 16 }}>vs</span>
          <Stepper label="Their score" value={form.their_score} onChange={(v) => set('their_score', v)} />
        </div>
      </Group>
      <Field label="Match Notes" style={{ marginBottom: 16 }}>
        <textarea className="inp" value={form.match_notes} onChange={(e) => set('match_notes', e.target.value)} placeholder="Tactics, performance notes..." />
      </Field>

      {sheetPlayers.length > 0 && (
        <Group label="Team sheet: start, sub, goals, assists" style={{ marginBottom: 16 }}>
          {missing > 0 && <p style={{ fontSize: 12, color: 'var(--txt3)', marginBottom: 8 }}>{missing} of {form.our_score} goals not credited to a player yet.</p>}
          <div className="card">
            {sheetPlayers.map((p) => {
              const kind = appearanceOf(form, p.id)
              const goals = countFor(form.goals, p.id)
              const assists = countFor(form.assists, p.id)
              const showStats = (kind !== undefined && kind !== 'dnp') || goals > 0 || assists > 0
              return (
                <div key={p.id} className="row" style={{ cursor: 'default', flexDirection: 'column', alignItems: 'stretch', gap: 8 }}>
                  <div style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
                    <div className="av" style={{ fontSize: 11 }}>{p.number || '?'}</div>
                    <div style={{ flex: 1, fontSize: 13, fontWeight: 500 }}>{fullName(p)}</div>
                    {(['started', 'sub'] as const).map((k) => {
                      const on = kind === k
                      return (
                        <button key={k} className="mini" aria-pressed={on} onClick={() => set('appearances', toggleAppearance(form.appearances, p.id, k))}
                          style={on ? { background: KIND_COLOR[k], color: '#0e0e10', borderColor: KIND_COLOR[k] } : undefined}>
                          {k === 'started' ? 'START' : 'SUB'}
                        </button>
                      )
                    })}
                  </div>
                  {showStats && (
                    <div style={{ display: 'flex', gap: 16, paddingLeft: 48, alignItems: 'center', fontSize: 11, color: 'var(--txt3)', fontFamily: mono }}>
                      <span>G</span><Stepper small label={`${fullName(p)} goals`} value={goals} onChange={(n) => set('goals', setCount(form.goals, p.id, n))} />
                      <span>A</span><Stepper small label={`${fullName(p)} assists`} value={assists} onChange={(n) => set('assists', setCount(form.assists, p.id, n))} />
                    </div>
                  )}
                </div>
              )
            })}
          </div>
        </Group>
      )}
      <button className="btn-primary" onClick={save} disabled={!valid} style={{ opacity: valid ? 1 : 0.5 }}>{match ? 'Save Changes' : 'Add Match'}</button>
      {match && <button className="danger-btn" onClick={remove} style={{ marginTop: 10 }}>Delete Match</button>}
    </Sheet>
  )
}
