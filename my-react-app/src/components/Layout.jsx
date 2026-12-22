import { useNavigate, useLocation } from 'react-router-dom'
import Icon from './Icon'
import { LeafDeco } from './ui'

const NAV = [
  { to: '/dashboard', label: 'Today', icon: 'home' },
  { to: '/recommendations', label: 'Meals', icon: 'bowl' },
  { to: '/log', label: 'Scan', icon: 'scan', center: true },
  { to: '/history', label: 'History', icon: 'calendar' },
  { to: '/profile', label: 'Profile', icon: 'user' },
]

export function BottomNav() {
  const nav = useNavigate()
  const { pathname } = useLocation()
  return (
    <nav className="bottom-nav">
      {NAV.map((item) => {
        const active = pathname === item.to
        if (item.center) {
          return (
            <button key={item.to} className="nav-item center" aria-label="Log food or scan a barcode" onClick={() => nav(item.to)}>
              <span className="nav-center-btn"><Icon name={item.icon} size={26} /></span>
            </button>
          )
        }
        return (
          <button key={item.to} className={`nav-item ${active ? 'active' : ''}`} onClick={() => nav(item.to)}>
            <Icon name={item.icon} size={22} />
            <span>{item.label}</span>
          </button>
        )
      })}
    </nav>
  )
}

// Full-screen phone shell. `nav` toggles the bottom bar. `deco` toggles leaves.
export default function Layout({ children, nav = true, deco = false }) {
  return (
    <div className="app-shell">
      <div className="phone">
        {deco && <LeafDeco />}
        <div className={`screen ${nav ? '' : 'no-nav'}`}>{children}</div>
        {nav && <BottomNav />}
      </div>
    </div>
  )
}

// A simple top bar with back button + centered logo + optional right slot
export function TopBar({ onBack, right, center }) {
  const nav = useNavigate()
  return (
    <div className="topbar">
      {onBack !== false ? (
        <button className="icon-btn" onClick={onBack || (() => nav(-1))}>
          <Icon name="back" size={20} />
        </button>
      ) : <span style={{ width: 42 }} />}
      <div>{center}</div>
      {right || <span style={{ width: 42 }} />}
    </div>
  )
}
