import { useNavigate } from 'react-router-dom'
import Layout from '../components/Layout'
import { Logo } from '../components/ui'
import Icon from '../components/Icon'
import { useStore } from '../lib/store'
import { getTargets } from '../data/targets'

const LINKS = [
  { to: '/profile/edit', icon: 'user', title: 'Personal Details', desc: 'Name, age, gender and body metrics' },
  { to: '/dietary', icon: 'leaf', title: 'Dietary Preferences', desc: 'Diet and food preferences' },
  { to: '/religion', icon: 'shield', title: 'Religion & Culture', desc: 'Religious and cultural food rules' },
  { to: '/allergies', icon: 'medical', title: 'Allergies & Intolerances', desc: 'Foods and ingredients to avoid' },
  { to: '/medical', icon: 'medical', title: 'Medical Conditions', desc: 'For safer recommendations' },
  { to: '/nicotine', icon: 'wind', title: 'Nicotine Tracker', desc: 'Cigarettes, vape puffs, snus, and nutrition support' },
  { to: '/support', icon: 'heart', title: 'Support SimpleVit', desc: 'Donations, reports, and sponsor enquiries' },
  { to: '/settings', icon: 'gear', title: 'Settings', desc: 'Notifications, units, privacy' },
]

export default function ProfileHub() {
  const nav = useNavigate()
  const store = useStore()
  const { state } = store
  const p = state.profile || {}
  const targets = getTargets(p)

  return (
    <Layout>
      <div className="between" style={{ marginBottom: 16 }}>
        <Logo size={26} />
        <button className="icon-btn" onClick={() => nav('/settings')}><Icon name="gear" size={20} /></button>
      </div>

      {/* Profile header */}
      <div className="card" style={{ textAlign: 'center', marginBottom: 16, background: 'linear-gradient(135deg,#f1f9f3,#ffffff)' }}>
        <div style={{ width: 70, height: 70, borderRadius: 999, margin: '0 auto 10px', background: 'var(--green-100)', display: 'grid', placeItems: 'center', fontSize: 32 }}>
          {(p.name || 'U')[0].toUpperCase()}
        </div>
        <div className="h2">{p.name || 'Your profile'}</div>
        <div className="sub">{state.user?.email}</div>
        <div className="row" style={{ justifyContent: 'center', gap: 8, marginTop: 10, flexWrap: 'wrap' }}>
          <span className="chip">🌱 Nutrition tracking</span>
          <span className="chip gray">Vitamins & minerals</span>
        </div>
      </div>

      {/* Quick stats */}
      <div className="grid-3" style={{ marginBottom: 16 }}>
        <Stat label="Age" value={p.age} />
        <Stat label="Height" value={`${p.height}cm`} />
        <Stat label="Weight" value={`${p.weight}kg`} />
      </div>
      <div className="grid-2" style={{ marginBottom: 18 }}>
        <Stat label="Daily calories" value={`${targets.calories.toLocaleString()}`} sub="kcal target" />
        <Stat label="Protein target" value={`${targets.protein}g`} sub="per day" />
      </div>

      <button
        className="card profile-support-card"
        onClick={() => nav('/support')}
      >
        <div className="row" style={{ alignItems: 'flex-start' }}>
          <div className="icon-circle"><Icon name="heart" size={20} style={{ fill: 'var(--green-500)' }} /></div>
          <div style={{ flex: 1, textAlign: 'left' }}>
            <div className="h2">Support SimpleVit</div>
            <div className="sub" style={{ marginTop: 4 }}>Donations, sponsor info, and the paid dietician PDF report.</div>
          </div>
          <Icon name="chevron" size={18} style={{ color: 'var(--green-700)', flexShrink: 0 }} />
        </div>
      </button>

      {/* Links */}
      <div className="gap-10">
        {LINKS.map((l) => (
          <button key={l.to} className="card row" style={{ width: '100%', textAlign: 'left' }} onClick={() => nav(l.to)}>
            <div className="icon-circle sm"><Icon name={l.icon} size={17} /></div>
            <div style={{ flex: 1 }}>
              <div className="h3" style={{ fontSize: 14.5 }}>{l.title}</div>
              <div className="note">{l.desc}</div>
            </div>
            <Icon name="chevron" size={16} style={{ color: 'var(--muted)' }} />
          </button>
        ))}
      </div>

      <button
        className="btn btn-outline"
        style={{ marginTop: 18 }}
        onClick={() => { void store.logout().then(() => nav('/')) }}
      >
        <Icon name="logout" size={18} /> Log out
      </button>
    </Layout>
  )
}

function Stat({ label, value, sub }) {
  return (
    <div className="card" style={{ textAlign: 'center', padding: 14 }}>
      <div className="h2" style={{ fontSize: 20, color: 'var(--green-800)' }}>{value}</div>
      <div className="note">{label}</div>
      {sub && <div className="note" style={{ fontSize: 10.5 }}>{sub}</div>}
    </div>
  )
}
