import { useState } from 'react'
import { formatDay } from '../../core/dates'
import { matchesNewestFirst, resultOf, seasonRecord, type Result } from '../../core/matches'
import type { Match } from '../../core/schema'
import { useData } from '../../app/useData'
import { Icon } from '../../ui/Icon'
import { EmptyState } from '../../ui/Modal'
import { MatchSheet } from './MatchSheet'

const RESULT_STYLE: Record<Result, { color: string; bg: string }> = {
  W: { color: 'var(--lime)', bg: 'var(--lime-d)' },
  D: { color: 'var(--amber)', bg: 'var(--amber-d)' },
  L: { color: 'var(--red)', bg: 'var(--red-d)' },
}

function SeasonBar({ matches }: { matches: readonly Match[] }) {
  const r = seasonRecord(matches)
  if (!r.played) return null
  return (
    <div style={{ display: 'flex', margin: '0 20px 16px', gap: 8 }}>
      <div className="sc-stat"><div className="sc-val">{r.won}-{r.drawn}-{r.lost}</div><div className="sc-lbl">W-D-L</div></div>
      <div className="sc-stat"><div className="sc-val" style={{ color: 'var(--lime)' }}>{r.goalsFor}</div><div className="sc-lbl">For</div></div>
      <div className="sc-stat"><div className="sc-val" style={{ color: 'var(--red)' }}>{r.goalsAgainst}</div><div className="sc-lbl">Against</div></div>
    </div>
  )
}

function MatchCard({ match, onOpen }: { match: Match; onOpen: () => void }) {
  const result = resultOf(match)
  const style = RESULT_STYLE[result]
  const starters = match.appearances.filter((a) => a.played === 'started').length
  return (
    <button onClick={onOpen} style={{ width: '100%', background: 'var(--bg2)', border: '1px solid var(--border2)', borderRadius: 12, padding: '14px 16px', textAlign: 'left', cursor: 'pointer', fontFamily: 'inherit', color: 'inherit' }}>
      <div style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
        <div style={{ width: 36, height: 36, borderRadius: 10, background: style.bg, display: 'flex', alignItems: 'center', justifyContent: 'center', flexShrink: 0 }}>
          <span style={{ fontFamily: "'IBM Plex Mono',monospace", fontWeight: 700, fontSize: 14, color: style.color }}>{result}</span>
        </div>
        <div style={{ flex: 1, minWidth: 0 }}>
          <div style={{ fontFamily: "'Space Grotesk',sans-serif", fontWeight: 700, fontSize: 15, display: 'flex', justifyContent: 'space-between', gap: 8 }}>
            <span style={{ overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>vs {match.opponent}</span>
            <span style={{ color: style.color }}>{match.our_score}–{match.their_score}</span>
          </div>
          <div style={{ fontSize: 12, color: 'var(--txt2)', marginTop: 4, display: 'flex', gap: 6, flexWrap: 'wrap' }}>
            <span className="badge badge-cooldown">{formatDay(match.date)}</span>
            <span className="badge badge-cooldown">{match.home_away}</span>
            <span className="badge badge-cooldown">{match.competition}</span>
            {starters > 0 && <span className="badge badge-cooldown">{starters} starters</span>}
          </div>
        </div>
      </div>
    </button>
  )
}

export function MatchesPage() {
  const { matches } = useData()
  const [sheet, setSheet] = useState<{ match?: Match } | null>(null)
  const list = matchesNewestFirst(matches)

  return (
    <div className="screen-fixed">
      <div className="ph" style={{ paddingBottom: 8 }}>
        <h1 className="pt">Matches</h1>
        <div className="ps">{list.length} {list.length === 1 ? 'match' : 'matches'}</div>
      </div>
      <SeasonBar matches={matches} />
      <div className="page-content">
        {list.length === 0 && <EmptyState title="No matches yet" hint="Log your first match with the + button." />}
        <div style={{ padding: '0 20px', display: 'flex', flexDirection: 'column', gap: 8 }}>
          {list.map((m) => <MatchCard key={m.id} match={m} onOpen={() => setSheet({ match: m })} />)}
        </div>
      </div>
      <button className="fab" aria-label="Add match" onClick={() => setSheet({})}><Icon n="plus" s={22} c="#0e0e10" /></button>
      {sheet && <MatchSheet match={sheet.match} onClose={() => setSheet(null)} />}
    </div>
  )
}
