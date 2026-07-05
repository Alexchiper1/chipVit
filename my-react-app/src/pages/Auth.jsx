import { useState } from 'react'
import { useNavigate, useSearchParams } from 'react-router-dom'
import Layout, { TopBar } from '../components/Layout'
import { Logo } from '../components/ui'
import Icon from '../components/Icon'
import { useStore } from '../lib/store'

export default function Auth() {
  const [params] = useSearchParams()
  const nav = useNavigate()
  const store = useStore()
  const [mode, setMode] = useState(params.get('mode') === 'login' ? 'login' : 'signup')
  const [name, setName] = useState('')
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [loading, setLoading] = useState(false)

  const isSignup = mode === 'signup'
  const valid = email.includes('@') && password.length >= 4 && (!isSignup || name.trim())

  function submit(e) {
    e.preventDefault()
    if (!valid) return
    setLoading(true)
    setTimeout(() => {
      if (isSignup) {
        store.signup(email, name.trim())
        nav('/setup')
      } else {
        store.login(email)
        // if returning demo user already has profile, go to dashboard
        nav(store.state.profile?.age ? '/dashboard' : '/setup')
      }
    }, 650)
  }

  return (
    <Layout nav={false} deco>
      <TopBar onBack={() => nav('/')} />
      <div className="center gap-6" style={{ marginBottom: 22 }}>
        <Logo size={34} />
        <h1 className="h1" style={{ marginTop: 12 }}>{isSignup ? 'Create your account' : 'Welcome back'}</h1>
        <p className="sub">{isSignup ? 'Start your personalised nutrition journey.' : 'Sign in to continue where you left off.'}</p>
      </div>

      <form className="gap-14" onSubmit={submit}>
        {isSignup && (
          <div>
            <label className="field-label"><Icon name="user" size={17} /> Full name</label>
            <input className="input" placeholder="Enter your name" value={name} onChange={(e) => setName(e.target.value)} />
          </div>
        )}
        <div>
          <label className="field-label"><Icon name="bell" size={17} /> Email</label>
          <input className="input" type="email" placeholder="you@example.com" value={email} onChange={(e) => setEmail(e.target.value)} />
        </div>
        <div>
          <label className="field-label"><Icon name="lock" size={17} /> Password</label>
          <input className="input" type="password" placeholder="••••••••" value={password} onChange={(e) => setPassword(e.target.value)} />
        </div>

        <button className="btn btn-primary" disabled={!valid || loading}>
          {loading ? <span className="spinner" /> : <>{isSignup ? 'Create account' : 'Sign in'} <Icon name="next" size={18} /></>}
        </button>
      </form>

      <div className="center" style={{ marginTop: 18 }}>
        <button className="sub" onClick={() => setMode(isSignup ? 'login' : 'signup')}>
          {isSignup ? 'Already have an account? ' : "Don't have an account? "}
          <span className="text-green">{isSignup ? 'Sign in' : 'Sign up'}</span>
        </button>
      </div>

      <div className="divider" style={{ margin: '22px 0 14px' }} />
      <button className="btn btn-ghost" onClick={() => { store.seedDemo(); nav('/dashboard') }}>
        <Icon name="sparkle" size={17} /> Explore with demo data (Priya)
      </button>
      <p className="note center" style={{ marginTop: 10 }}>Loads a sample profile and a week of meals so you can see everything working.</p>
    </Layout>
  )
}
