import { useEffect, useState, type ReactNode } from 'react'
import { HashRouter, Navigate, Route, Routes, useLocation } from 'react-router-dom'
import { MatchesPage } from '../features/matches/MatchesPage'
import { Onboarding } from '../features/onboarding/Onboarding'
import { DrillsPage } from '../features/sessions/DrillsPage'
import { SessionsPage } from '../features/sessions/SessionsPage'
import { SettingsPage } from '../features/settings/SettingsPage'
import { PlayerProfilePage } from '../features/squad/PlayerProfilePage'
import { SquadPage } from '../features/squad/SquadPage'
import { BottomNav } from '../ui/BottomNav'
import { Splash } from '../ui/Splash'
import { SW_UPDATE_EVENT } from './pwa'
import { useData } from './useData'

const FEEDBACK_EMAIL = 'kelvinmusiomi99@gmail.com'

function UpdateBanner() {
  const [registration, setRegistration] = useState<ServiceWorkerRegistration | null>(null)

  useEffect(() => {
    const onUpdate = (e: Event) => setRegistration((e as CustomEvent<ServiceWorkerRegistration>).detail)
    window.addEventListener(SW_UPDATE_EVENT, onUpdate)
    return () => window.removeEventListener(SW_UPDATE_EVENT, onUpdate)
  }, [])

  if (!registration) return null
  return (
    <div role="status" style={{ position: 'fixed', top: 0, left: 0, right: 0, zIndex: 9999, background: 'var(--lime)', color: '#0e0e10', display: 'flex', alignItems: 'center', justifyContent: 'space-between', padding: 'calc(10px + env(safe-area-inset-top, 0px)) 16px 10px', fontSize: 13, fontWeight: 600, gap: 12 }}>
      <span>New version available</span>
      <div style={{ display: 'flex', gap: 8 }}>
        <button onClick={() => { registration.waiting?.postMessage({ type: 'SKIP_WAITING' }); setRegistration(null) }} style={{ background: '#0e0e10', color: 'var(--lime)', padding: '4px 12px', borderRadius: 6, fontWeight: 700, fontSize: 12, border: 'none', cursor: 'pointer' }}>Update now</button>
        <button aria-label="Dismiss" onClick={() => setRegistration(null)} style={{ background: 'transparent', color: 'rgba(14,14,16,0.6)', fontSize: 18, lineHeight: 1, border: 'none', cursor: 'pointer' }}>×</button>
      </div>
    </div>
  )
}

/** Chrome's install event, which TypeScript's DOM types do not include yet. */
interface BeforeInstallPromptEvent extends Event {
  prompt: () => Promise<void>
  userChoice: Promise<{ outcome: 'accepted' | 'dismissed' }>
}

function InstallPrompt() {
  const [prompt, setPrompt] = useState<BeforeInstallPromptEvent | null>(null)

  useEffect(() => {
    const onPrompt = (e: Event) => { e.preventDefault(); setPrompt(e as BeforeInstallPromptEvent) }
    window.addEventListener('beforeinstallprompt', onPrompt)
    return () => window.removeEventListener('beforeinstallprompt', onPrompt)
  }, [])

  if (!prompt) return null
  const install = () => {
    void prompt.prompt()
    void prompt.userChoice.then(() => setPrompt(null))
  }
  return (
    <div style={{ position: 'fixed', bottom: 88, left: 16, right: 16, zIndex: 900, background: 'var(--bg2)', border: '1px solid var(--border)', borderRadius: 14, padding: '14px 16px', boxShadow: '0 8px 32px rgba(0,0,0,0.4)', display: 'flex', alignItems: 'center', gap: 12 }}>
      <div style={{ flex: 1 }}>
        <div style={{ fontWeight: 700, fontSize: 14 }}>Add Charter to Home Screen</div>
        <div style={{ fontSize: 12, color: 'var(--txt2)', marginTop: 2 }}>Works offline, no internet needed</div>
      </div>
      <div style={{ display: 'flex', flexDirection: 'column', gap: 6 }}>
        <button onClick={install} style={{ background: 'var(--lime)', color: '#0e0e10', padding: '6px 12px', borderRadius: 8, fontWeight: 700, fontSize: 12, border: 'none', cursor: 'pointer' }}>Install</button>
        <button onClick={() => setPrompt(null)} style={{ background: 'transparent', color: 'var(--txt2)', fontSize: 11, fontWeight: 500, border: 'none', cursor: 'pointer' }}>Not now</button>
      </div>
    </div>
  )
}

function FeedbackButton() {
  const { pathname } = useLocation()
  if (pathname !== '/settings') return null
  const href = `mailto:${FEEDBACK_EMAIL}?subject=${encodeURIComponent(`[Charter Beta] Feedback - ${pathname}`)}&body=${encodeURIComponent(`Screen: ${pathname}\nTime: ${new Date().toLocaleString('en-US')}\nApp: Charter v${__APP_VERSION__}\n\n---\nFeedback:\n\n`)}`
  return (
    <a href={href} aria-label="Send beta feedback" title="Send beta feedback" style={{ position: 'fixed', bottom: 90, left: 16, zIndex: 30, width: 40, height: 40, borderRadius: '50%', background: 'var(--bg2)', border: '1.5px solid var(--border)', color: 'var(--txt2)', fontSize: 16, display: 'flex', alignItems: 'center', justifyContent: 'center', boxShadow: '0 2px 12px rgba(0,0,0,0.35)', textDecoration: 'none' }}>
      ?
    </a>
  )
}

/** A tab screen with the bottom navigation under it. */
function Tab({ children }: { children: ReactNode }) {
  return (
    <div style={{ display: 'flex', flexDirection: 'column', height: '100%', position: 'relative' }}>
      <div style={{ flex: 1, overflow: 'hidden', display: 'flex', flexDirection: 'column' }}>{children}</div>
      <BottomNav />
    </div>
  )
}

export function App() {
  const { onboarded } = useData()
  const [splashDone, setSplashDone] = useState(false)

  if (!onboarded) {
    return <div className="app-shell"><Onboarding /></div>
  }

  return (
    <HashRouter>
      <div className="app-shell">
        {!splashDone && <Splash onDone={() => setSplashDone(true)} />}
        <UpdateBanner />
        <InstallPrompt />
        <Routes>
          <Route path="/" element={<Navigate to="/squad" replace />} />
          <Route path="/squad" element={<Tab><SquadPage /></Tab>} />
          <Route path="/sessions" element={<Tab><SessionsPage /></Tab>} />
          <Route path="/drills" element={<Tab><DrillsPage /></Tab>} />
          <Route path="/matches" element={<Tab><MatchesPage /></Tab>} />
          <Route path="/settings" element={<Tab><SettingsPage /></Tab>} />
          <Route path="/player/:id" element={<PlayerProfilePage />} />
          <Route path="*" element={<Navigate to="/squad" replace />} />
        </Routes>
        <FeedbackButton />
      </div>
    </HashRouter>
  )
}
