import { useNavigate } from 'react-router-dom'
import Layout from '../components/Layout'
import { Logo } from '../components/ui'
import Icon from '../components/Icon'

const FEATURES = [
  { icon: 'chart', title: 'Track nutrients', text: 'Log meals and instantly see what your body gets.' },
  { icon: 'heart', title: 'Respects diet & religion', text: 'Personalised to your preferences and beliefs.' },
  { icon: 'sparkle', title: 'Smart recommendations', text: 'Food ideas shaped by your recorded day.' },
]

export default function Landing() {
  const nav = useNavigate()

  return (
    <Layout nav={false} deco>
      <main className="landing-page fade-in">
        <div className="center gap-6 landing-brand">
          <Logo size={44} />
          <div className="sub">Free nutrition tracking</div>
        </div>

        <div className="landing-hero">
          <div className="landing-hero-art">
            <img className="landing-logo-art" src="/favicon.svg" alt="" width="120" height="120" />
            <div className="landing-food-row" aria-hidden="true">
              <span className="brand-pillar"><Icon name="drop" size={23} /></span>
              <span className="brand-pillar"><Icon name="bowl" size={23} /></span>
              <span className="brand-pillar"><Icon name="target" size={23} /></span>
            </div>
          </div>
          <div className="card landing-score-card">
            <div className="note">Example nutrition score</div>
            <div className="h2">87</div>
            <div className="note">Great choice! 🙂</div>
          </div>
        </div>

        <h1 className="h1 center landing-title">What should I<br />eat next?</h1>
        <p className="sub center landing-subtitle">
          Track your food, check nutrients, and get personalised food ideas on what to eat next - tailored just for you.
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
          <button className="btn btn-primary" onClick={() => nav('/auth')}>
            Open my diary <Icon name="next" size={18} />
          </button>
          <button className="btn btn-outline" onClick={() => nav('/privacy')}>Privacy and terms</button>
        </div>

        <div className="row landing-privacy">
          <Icon name="heart" size={14} /> Free to use &middot; Optional donations
        </div>
      </main>
    </Layout>
  )
}
