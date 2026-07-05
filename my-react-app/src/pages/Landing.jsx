import { useNavigate } from 'react-router-dom'
import Layout from '../components/Layout'
import { Logo } from '../components/ui'
import Icon from '../components/Icon'

const FEATURES = [
  { icon: 'chart', title: 'Track nutrients', text: 'Log meals and instantly see what your body gets.' },
  { icon: 'heart', title: 'Respects diet & religion', text: 'Personalised to your preferences and beliefs.' },
  { icon: 'sparkle', title: 'Smart recommendations', text: 'AI suggests what to eat next, just for you.' },
]

export default function Landing() {
  const nav = useNavigate()
  return (
    <Layout nav={false} deco>
      <div className="center gap-6 fade-in" style={{ paddingTop: 8 }}>
        <Logo size={44} />
        <div className="sub" style={{ marginTop: -2 }}>AI nutrition assistant</div>
      </div>

      {/* Hero visual */}
      <div style={{ position: 'relative', margin: '22px 0 10px' }}>
        <div style={{
          background: 'radial-gradient(circle at 50% 45%, #e7f4ea 0%, transparent 70%)',
          borderRadius: 30, padding: '26px 10px', textAlign: 'center',
        }}>
          <div style={{ fontSize: 92, lineHeight: 1 }}>🥗</div>
          <div className="row" style={{ justifyContent: 'center', gap: 8, marginTop: 8 }}>
            <span style={{ fontSize: 34 }}>💧</span>
            <span style={{ fontSize: 30 }}>🍊</span>
            <span style={{ fontSize: 30 }}>🥑</span>
          </div>
        </div>
        <div className="card" style={{ position: 'absolute', top: 6, left: 0, padding: '10px 14px', textAlign: 'center' }}>
          <div className="note">Today's Score</div>
          <div className="h2" style={{ color: 'var(--green-700)' }}>87</div>
          <div className="note" style={{ color: 'var(--green-600)' }}>Great choice! 🙂</div>
        </div>
      </div>

      <h1 className="h1 center" style={{ marginTop: 10 }}>Eat well. Feel better.<br />Every day. 🌱</h1>
      <p className="sub center" style={{ margin: '10px 6px 0' }}>
        Track your food, check nutrients, and get AI-powered recommendations on what to eat next — tailored just for you.
      </p>

      <div className="grid-3" style={{ margin: '22px 0' }}>
        {FEATURES.map((f) => (
          <div key={f.title} className="card" style={{ padding: 14, textAlign: 'center' }}>
            <div className="icon-circle" style={{ margin: '0 auto 8px' }}><Icon name={f.icon} size={20} /></div>
            <div className="h3" style={{ fontSize: 13.5, lineHeight: 1.25 }}>{f.title}</div>
            <div className="note" style={{ marginTop: 5 }}>{f.text}</div>
          </div>
        ))}
      </div>

      <div className="gap-10">
        <button className="btn btn-primary" onClick={() => nav('/auth?mode=signup')}>
          Get Started <Icon name="next" size={18} />
        </button>
        <button className="btn btn-outline" onClick={() => nav('/auth?mode=login')}>Sign In</button>
      </div>

      <div className="row" style={{ justifyContent: 'center', marginTop: 16, color: 'var(--muted)', fontSize: 12.5 }}>
        <Icon name="lock" size={14} /> Your data is private and secure
      </div>
    </Layout>
  )
}
