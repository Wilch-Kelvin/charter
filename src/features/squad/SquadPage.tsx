import { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { recentStatuses, summarise } from '../../core/attendance'
import { live } from '../../core/collections'
import { byKit, fullName, initials, matchesSearch, POSITION_GROUPS } from '../../core/players'
import type { Player, Session } from '../../core/schema'
import { useData } from '../../app/useData'
import { Icon } from '../../ui/Icon'
import { EmptyState } from '../../ui/Modal'
import { AddPlayerSheet } from './AddPlayerSheet'
import { RegisterSheet } from './RegisterSheet'

type Tab = 'roster' | 'attendance'
const mono = "'IBM Plex Mono',monospace"

function AttendanceBadge({ player, sessions }: { player: Player; sessions: readonly Session[] }) {
  const dots = recentStatuses(sessions, player.id)
  const { rate } = summarise(sessions, player.id)
  return (
    <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'flex-end', gap: 4 }}>
      {dots.length > 0 && (
        <div className="att-dots" aria-label={`Last ${dots.length} sessions: ${dots.join(', ')}`}>
          {dots.map((d, i) => <div key={i} className={`ad ${d === 'present' ? 'p' : d === 'late' ? 'l' : 'a'}`} />)}
        </div>
      )}
      {rate !== null && <span style={{ fontSize: 11, color: 'var(--txt3)', fontFamily: mono }}>{rate}%</span>}
    </div>
  )
}

function PlayerRow({ player, sessions, showPosition = false }: { player: Player; sessions: readonly Session[]; showPosition?: boolean }) {
  const navigate = useNavigate()
  return (
    <button className="row" style={{ width: '100%', background: 'none', border: 'none', color: 'inherit', textAlign: 'left', fontFamily: 'inherit' }} onClick={() => navigate(`/player/${player.id}`)}>
      <div className="av">{initials(player)}</div>
      <div style={{ flex: 1, minWidth: 0 }}>
        <div style={{ fontSize: 14, fontWeight: 500, display: 'flex', gap: 6, alignItems: 'center' }}>
          {fullName(player)}
          {player.medical_notes && <Icon n="warn" s={12} c="var(--red)" />}
        </div>
        {showPosition
          ? <span className={`badge badge-${player.position.toLowerCase()}`}>{player.position}</span>
          : <div style={{ fontSize: 12, color: 'var(--txt3)', marginTop: 2 }}>#{player.number || '-'}</div>}
      </div>
      <AttendanceBadge player={player} sessions={sessions} />
      <Icon n="chevron" s={16} c="var(--txt3)" />
    </button>
  )
}

function Group({ label, players, sessions }: { label: string; players: readonly Player[]; sessions: readonly Session[] }) {
  if (!players.length) return null
  return (
    <div style={{ marginBottom: 16 }}>
      <div className="sh">
        <span className="sl">{label}</span>
        <span style={{ fontSize: 11, color: 'var(--txt3)', fontFamily: mono }}>{players.length}</span>
      </div>
      <div style={{ margin: '0 20px' }} className="card">
        {players.map((p) => <PlayerRow key={p.id} player={p} sessions={sessions} />)}
      </div>
    </div>
  )
}

export function SquadPage() {
  const { players: allPlayers, sessions, settings } = useData()
  const [tab, setTab] = useState<Tab>('roster')
  const [search, setSearch] = useState('')
  const [showAdd, setShowAdd] = useState(false)
  const [showRegister, setShowRegister] = useState(false)

  const roster = live(allPlayers).sort(byKit)
  const active = roster.filter((p) => p.status === 'active')
  const inactive = roster.filter((p) => p.status === 'inactive')
  const filtered = active.filter((p) => matchesSearch(p, search))

  return (
    <div className="screen-fixed">
      <div className="ph" style={{ paddingBottom: 8 }}>
        <h1 className="pt">Squad</h1>
        <div className="ps">{settings.team_name || 'My Team'} &middot; {active.length} players</div>
      </div>

      <div style={{ padding: '0 20px 12px', display: 'flex', gap: 8 }}>
        <button onClick={() => setShowRegister(true)} style={{ flex: 1, padding: '10px', background: 'var(--lime)', color: '#0e0e10', fontWeight: 700, fontSize: 14, border: 'none', borderRadius: 10, cursor: 'pointer', fontFamily: 'inherit' }}>
          Take Register
        </button>
      </div>

      <div className="tabs" role="tablist">
        {(['roster', 'attendance'] as const).map((t) => (
          <button key={t} role="tab" aria-selected={tab === t} className={`tb ${tab === t ? 'active' : ''}`} onClick={() => setTab(t)}>{t}</button>
        ))}
      </div>

      {tab === 'roster' && (
        <>
          <div className="sbar">
            <Icon n="search" s={15} c="var(--txt3)" />
            <input className="sinp" placeholder="Search players..." aria-label="Search players" value={search} onChange={(e) => setSearch(e.target.value)} />
          </div>
          <div className="page-content">
            {POSITION_GROUPS.map(({ key, label }) => (
              <Group key={key} label={label} players={filtered.filter((p) => p.position === key)} sessions={sessions} />
            ))}
            {!search && <Group label="Inactive" players={inactive} sessions={sessions} />}
            {filtered.length === 0 && (
              <EmptyState title={search ? 'No players found' : 'No players yet'} hint={search ? 'Try another name.' : 'Add your first player with the + button.'} />
            )}
          </div>
        </>
      )}

      {tab === 'attendance' && (
        <div className="page-content">
          <div style={{ padding: '0 20px 16px' }}>
            <div style={{ background: 'var(--lime-d2)', border: '1px solid rgba(200,241,53,.12)', borderRadius: 12, padding: '14px 16px', marginBottom: 14 }}>
              <div style={{ fontSize: 11, color: 'var(--lime)', fontFamily: mono, textTransform: 'uppercase', letterSpacing: 0.5, marginBottom: 4 }}>Quick view</div>
              <div style={{ fontSize: 13, color: 'var(--txt2)' }}>Last 5 sessions, oldest to newest. Green = present, amber = late, empty = absent. Late counts as attended.</div>
            </div>
            {active.length > 0 && (
              <div className="card">
                {active.map((p) => <PlayerRow key={p.id} player={p} sessions={sessions} showPosition />)}
              </div>
            )}
          </div>
        </div>
      )}

      <button className="fab" aria-label="Add player" onClick={() => setShowAdd(true)}><Icon n="plus" s={22} c="#0e0e10" /></button>
      {showAdd && <AddPlayerSheet onClose={() => setShowAdd(false)} />}
      {showRegister && <RegisterSheet onClose={() => setShowRegister(false)} />}
    </div>
  )
}
