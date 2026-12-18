import { NavLink } from 'react-router-dom'
import { Icon, type IconName } from './Icon'

const tabs: readonly { to: string; icon: IconName; label: string }[] = [
  { to: '/squad',    icon: 'squad',    label: 'Squad' },
  { to: '/sessions', icon: 'sessions', label: 'Sessions' },
  { to: '/drills',   icon: 'drills',   label: 'Drills' },
  { to: '/matches',  icon: 'matches',  label: 'Matches' },
  { to: '/settings', icon: 'settings', label: 'Setup' },
]

export function BottomNav() {
  return (
    <nav className="bnav" aria-label="Main">
      {tabs.map(t => (
        <NavLink key={t.to} to={t.to} className={({ isActive }) => `ni${isActive ? ' active' : ''}`}>
          <Icon n={t.icon} s={22} />
          <span>{t.label}</span>
        </NavLink>
      ))}
    </nav>
  )
}
