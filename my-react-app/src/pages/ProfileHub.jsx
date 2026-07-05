import { useNavigate } from 'react-router-dom'
import Layout from '../components/Layout'
import { Logo } from '../components/ui'
import Icon from '../components/Icon'
import { useStore } from '../lib/store'
import { GOALS, ACTIVITIES } from '../data/options'
import { getTargets } from '../data/targets'

const LINKS = [
  { to: '/setup', icon: 'user', title: 'Edit Profile', desc: 'Name, age, body metrics, goal' },
  { to: '/dietary', icon: 'leaf', title: 'Dietary & Religion', desc: 'Preferences and allergies' },
  { to: '/medical', icon: 'medical', title: 'Medical Conditions', desc: 'For safer recommendations' },
  { to: '/smoking', icon: 'wind', title: 'Fresh-Air Breaks', desc: 'Smoking & wellbeing tracker' },
  { to: '/settings', icon: 'gear', title: 'Settings', desc: 'Notifications, units, privacy' },
]

export default function ProfileHub() {
  const nav = useNavigate()
  const { state } = useStore()
  const p = state.profile || {}
  const targets = getTargets(p)
  const goal = GOALS.find((g) => g.key === p.goal)
  const activity = ACTIVITIES.find((a) => a.key === p.activity)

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
          {goal && <span className="chip">{goal.emoji} {goal.label}</span>}
          {activity && <span className="chip gray">{activity.emoji} {activity.label}</span>}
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
