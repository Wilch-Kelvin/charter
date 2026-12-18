import { localToday } from '../../core/dates'
import { buildSampleData } from '../../core/sampleData'
import { repo } from '../../storage'

const LOGO = (
  <svg viewBox="0 0 24 24" width="38" height="38" fill="none" aria-hidden="true"><circle cx="12" cy="12" r="10" stroke="#0e0e10" strokeWidth="1.5" fill="none" /><path d="M12 6l2 4h4l-3 3 1 4-4-3-4 3 1-4-3-3h4z" fill="#0e0e10" /></svg>
)

const POINTS = [
  'Plan your practice in minutes',
  'Take attendance in 30 seconds',
  'Log every match, goal and assist',
  "Track every player's development",
  'Works offline - no signal needed',
]

/** First launch: start empty or explore with the demo squad. */
export function Onboarding() {
  function loadDemo() {
    repo.replaceAll(buildSampleData(localToday(), () => crypto.randomUUID(), new Date().toISOString()))
  }

  return (
    <main style={{ height: '100dvh', display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', padding: '32px 24px', background: 'var(--bg)', textAlign: 'center' }}>
      <div style={{ width: 72, height: 72, borderRadius: 18, background: 'var(--lime)', display: 'flex', alignItems: 'center', justifyContent: 'center', margin: '0 auto 20px', boxShadow: '0 8px 32px rgba(200,241,53,.3)' }}>{LOGO}</div>
      <h1 style={{ fontFamily: "'Space Grotesk',sans-serif", fontWeight: 700, fontSize: 40, letterSpacing: '-1.5px', lineHeight: 1 }}>Charter</h1>
      <p style={{ fontSize: 14, color: 'var(--txt2)', marginTop: 10, fontStyle: 'italic' }}>Your team's training and match book.</p>

      <ul style={{ width: '100%', maxWidth: 320, margin: '40px 0 32px', listStyle: 'none' }}>
        {POINTS.map((t) => (
          <li key={t} style={{ padding: '14px 0', borderBottom: '1px solid var(--border2)', fontSize: 15, fontWeight: 500, textAlign: 'left' }}>{t}</li>
        ))}
      </ul>

      <button onClick={() => repo.completeOnboarding()} className="btn-primary" style={{ maxWidth: 320, fontSize: 17, padding: 16, boxShadow: '0 4px 20px rgba(200,241,53,.3)', marginBottom: 12 }}>
        Set Up My Team
      </button>
      <button onClick={loadDemo} style={{ width: '100%', maxWidth: 320, padding: 13, background: 'transparent', color: 'var(--txt2)', fontSize: 14, fontWeight: 600, borderRadius: 12, border: '1px solid var(--border)', cursor: 'pointer', fontFamily: 'inherit' }}>
        Explore with Demo Squad
      </button>
      <p style={{ fontSize: 11, color: 'var(--txt3)', marginTop: 20, maxWidth: 280 }}>All data stays on your device - No account needed - Works offline</p>
    </main>
  )
}
