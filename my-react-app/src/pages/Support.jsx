import { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import Layout, { TopBar } from '../components/Layout'
import { Logo } from '../components/ui'

const links = {
  2: import.meta.env.VITE_DONATION_2_URL,
  5: import.meta.env.VITE_DONATION_5_URL,
  10: import.meta.env.VITE_DONATION_10_URL,
}
const amounts = Object.keys(links).filter(key => {
  const url = links[key]
  return /^https:\/\//.test(url) && (import.meta.env.DEV || !url.includes('/test_'))
})

export default function Support() {
  const nav = useNavigate()
  const [amount, setAmount] = useState(amounts.includes('5') ? '5' : amounts[0])
  return (
    <Layout>
      <TopBar onBack={() => nav('/profile')} center={<Logo size={24} />} />
      <section className="card center gap-10">
        <h1 className="h1">Support ChipVit</h1>
        <p className="sub">Every feature is free, including PDF reports. An optional one-time donation helps cover hosting costs.</p>
        {amount ? <>
          <div className="row" style={{ justifyContent: 'center' }}>
            {amounts.map(value => <button key={value} aria-pressed={value === amount}
              className={value === amount ? 'btn btn-primary' : 'btn btn-outline'}
              onClick={() => setAmount(value)}>&euro;{value}</button>)}
          </div>
          {links[amount].includes('/test_') && <p className="note">Test checkout only. No money will be collected.</p>}
          <a className="btn btn-primary" href={links[amount]}>Donate &euro;{amount}</a>
        </> : <p className="note">Donations are currently unavailable.</p>}
      </section>
    </Layout>
  )
}
