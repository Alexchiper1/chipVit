import { useState } from 'react'
import { Link, Navigate, useNavigate } from 'react-router-dom'
import Layout, { TopBar } from '../components/Layout'
import { useStore } from '../lib/store'

export default function Auth() {
  const store = useStore()
  const nav = useNavigate()
  const [accept, setAccept] = useState(false)
  const [consent, setConsent] = useState(false)
  if (store.state.user?.consentVersion === 1) {
    return <Navigate to={store.state.profile?.age ? '/dashboard' : '/setup'} replace />
  }
  return <Layout nav={false}>
    <TopBar onBack={() => nav('/')} />
    <section className="card gap-14">
      <h1 className="h1">Your browser diary</h1>
      <p>Use a private device. Anyone with access to this browser profile can see your diary. Clearing site data removes it. There is no password, cloud sync or recovery.</p>
      <p>Earlier cloud accounts are unavailable in this version. Starting a diary leaves earlier records unchanged.</p>
      <Link to="/privacy">Read privacy, terms and medical limitations</Link>
      <label><input type="checkbox" checked={accept} onChange={e => setAccept(e.target.checked)} /> I am 18 or older and agree to the terms.</label>
      <label><input type="checkbox" checked={consent} onChange={e => setConsent(e.target.checked)} /> I explicitly consent to ChipVit storing and using my entries on this device for tracking and food suggestions. These may include body measurements, allergies, nicotine use and preferences revealing religious beliefs. I can withdraw by deleting my diary in Settings.</label>
      <button className="btn btn-primary" disabled={!accept || !consent} onClick={() => store.startDiary()}>Start my diary</button>
      <Link to="/">Leave without saving</Link>
    </section>
  </Layout>
}
