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
      <main className="landing-page fade-in">
        <div className="center gap-6 landing-brand">
          <Logo size={44} />
          <div className="sub">AI nutrition assistant</div>
        </div>

        <div className="landing-hero">
          <div className="landing-hero-art">
            <div className="landing-bowl" aria-hidden="true">🥗</div>
            <div className="landing-food-row" aria-hidden="true">
              <span>💧</span>
              <span>🍊</span>
              <span>🥑</span>
            </div>
          </div>
          <div className="card landing-score-card">
            <div className="note">Today's Score</div>
            <div className="h2">87</div>
            <div className="note">Great choice! 🙂</div>
          </div>
        </div>

        <h1 className="h1 center landing-title">Eat well. Feel better.<br />Every day. 🌱</h1>
        <p className="sub center landing-subtitle">
          Track your food, check nutrients, and get AI-powered recommendations on what to eat next - tailored just for you.
        </p>

        <div className="landing-feature-grid">
          {FEATURES.map((feature) => (
            <div key={feature.title} className="card landing-feature-card">
              <div className="icon-circle landing-feature-icon"><Icon name={feature.icon} size={20} /></div>
              <div className="landing-feature-copy">
                <div className="h3">{feature.title}</div>
                <div className="note">{feature.text}</div>
              </div>
            </div>
          ))}
        </div>

        <div className="gap-10 landing-actions">
          <button className="btn btn-primary" onClick={() => nav('/auth?mode=signup')}>
            Get Started <Icon name="next" size={18} />
          </button>
          <button className="btn btn-outline" onClick={() => nav('/auth?mode=login')}>Sign In</button>
        </div>

        <div className="row landing-privacy">
          <Icon name="lock" size={14} /> Your data is private and secure
        </div>
      </main>
    </Layout>
  )
}
