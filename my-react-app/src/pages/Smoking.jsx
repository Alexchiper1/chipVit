import { useState, useEffect } from 'react'
import { useNavigate } from 'react-router-dom'
import Layout, { TopBar } from '../components/Layout'
import { Logo, Disclaimer } from '../components/ui'
import Icon from '../components/Icon'
import { useStore } from '../lib/store'

const BREAK_IDEAS = [
  { icon: 'walk', text: 'Take a short walk' },
  { icon: 'drop', text: 'Drink some water' },
  { icon: 'muscle', text: 'Stretch your body' },
  { icon: 'wind', text: 'Breathe deeply' },
  { icon: 'device', text: 'Step away from the screen' },
]

export default function Smoking() {
  const nav = useNavigate()
  const store = useStore()
  const day = store.getDay()
  const [breathing, setBreathing] = useState(false)
  const [seconds, setSeconds] = useState(0)

  useEffect(() => {
    if (!breathing) return
    const id = setInterval(() => setSeconds((s) => s + 1), 1000)
    return () => clearInterval(id)
  }, [breathing])

  const phase = ['Breathe in…', 'Hold…', 'Breathe out…', 'Hold…'][Math.floor(seconds / 4) % 4]

  return (
    <Layout>
      <TopBar center={<Logo size={24} />} onBack={() => nav('/dashboard')} />
      <div className="center" style={{ marginBottom: 16 }}>
        <h1 className="h1">Fresh-Air Break Tracker</h1>
        <p className="sub" style={{ marginTop: 6 }}>Small breaks. Better choices. Stronger you.</p>
      </div>

      {/* Fresh air break card */}
      <div className="card" style={{ marginBottom: 16, background: 'linear-gradient(135deg,#f1f9f3,#e7f4ea)', borderColor: 'var(--green-100)' }}>
        <div className="row" style={{ alignItems: 'flex-start' }}>
          <div style={{ flex: 1 }}>
            <div className="h2" style={{ color: 'var(--green-800)' }}>Time for a Fresh Air Break</div>
            <p className="sub" style={{ margin: '6px 0 14px' }}>Step away for a few minutes and reset. You deserve it.</p>
          </div>
          <div style={{ fontSize: 46 }}>🌳</div>
        </div>
        <div className="gap-10">
          {BREAK_IDEAS.map((b) => (
            <div key={b.text} className="row">
              <div className="icon-circle sm"><Icon name={b.icon} size={16} /></div>
              <span style={{ fontWeight: 600, color: 'var(--ink)', fontSize: 14 }}>{b.text}</span>
            </div>
          ))}
        </div>
        <button className="btn btn-primary" style={{ marginTop: 16 }} onClick={() => { setBreathing(!breathing); setSeconds(0) }}>
          {breathing ? 'Stop Break' : 'Start Fresh Air Break'} 🌱
        </button>
        {breathing && (
          <div className="center fade-in" style={{ marginTop: 16 }}>
            <div className="breathe-circle" style={{ animationName: 'breathe' }}>
              <span style={{ fontWeight: 700, color: 'var(--green-800)' }}>{phase}</span>
            </div>
            <div className="note" style={{ marginTop: 10 }}>Follow the circle · {Math.floor(seconds / 60)}:{String(seconds % 60).padStart(2, '0')}</div>
          </div>
        )}
      </div>

      {/* Smoking log */}
      <div className="card" style={{ marginBottom: 16 }}>
        <div className="row" style={{ marginBottom: 12 }}>
          <div className="icon-circle sm"><Icon name="cigarette" size={16} /></div>
          <div style={{ flex: 1 }}>
            <div className="h3">Smoking Log (Optional)</div>
            <div className="note">Track to understand your patterns and stay in control.</div>
          </div>
        </div>
        <div className="card soft" style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', padding: '14px 18px' }}>
          <button className="icon-btn" onClick={() => store.setCigarettes(day.cigarettes - 1)}><Icon name="minus" size={18} /></button>
          <div className="center">
            <div className="note">Cigarettes logged today</div>
            <div className="h1" style={{ color: 'var(--green-800)' }}>{day.cigarettes}</div>
          </div>
          <button className="icon-btn" onClick={() => store.setCigarettes(day.cigarettes + 1)}><Icon name="plus" size={18} /></button>
        </div>
        <div className="row" style={{ justifyContent: 'center', marginTop: 10, color: 'var(--green-700)', fontSize: 12.5, fontWeight: 600 }}>
          <Icon name="heart" size={14} style={{ fill: 'var(--green-500)' }} /> Every cigarette not smoked is a win for your health.
        </div>
      </div>

      <div className="disclaimer" style={{ marginBottom: 16 }}>
        <Icon name="shield" size={18} style={{ flexShrink: 0, color: 'var(--green-600)' }} />
        Reducing or quitting smoking is the best choice you can make for your health.
      </div>

      {/* Nutrition support (only if smoked) */}
      {day.cigarettes > 0 && (
        <div className="card fade-in" style={{ marginBottom: 16 }}>
          <div className="row" style={{ marginBottom: 8 }}>
            <div className="icon-circle sm"><Icon name="leaf" size={16} /></div>
            <span className="h3">Nutrition Support</span>
            <span style={{ marginLeft: 'auto', fontSize: 26 }}>🥗</span>
          </div>
          <p className="sub">Antioxidant-rich foods like berries, leafy greens, oranges and nuts, plus vitamin C, support your body's natural defences.</p>
          <p className="note" style={{ marginTop: 8 }}>SimpleVit does not claim vitamins cancel or reverse any damage caused by smoking. Quitting or reducing is always the best option.</p>
        </div>
      )}

      <Disclaimer>Consider speaking to a healthcare professional for support with quitting. This is general guidance, not medical advice.</Disclaimer>
    </Layout>
  )
}
