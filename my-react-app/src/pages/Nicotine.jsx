import { useMemo } from 'react'
import { useNavigate } from 'react-router-dom'
import Layout, { TopBar } from '../components/Layout'
import { Logo, Disclaimer } from '../components/ui'
import Icon from '../components/Icon'
import { useStore } from '../lib/store'

const TRACKERS = [
  { key: 'cigarettes', label: 'Cigarettes', unit: 'cig', icon: 'cigarette', step: 1 },
  { key: 'vapePuffs', label: 'Vape puffs', unit: 'puffs', icon: 'wind', step: 5 },
  { key: 'snus', label: 'Snus portions', unit: 'portions', icon: 'box', step: 1 },
]

const SUPPORT_FOODS = [
  { emoji: '🍊', name: 'Orange or kiwi', nutrient: 'Vitamin C', text: 'Helps top up vitamin C, which is often worth prioritising when nicotine use is logged.' },
  { emoji: '🥦', name: 'Broccoli + spinach', nutrient: 'Vitamin C + K', text: 'Colourful greens add antioxidants, folate, vitamin K, and minerals.' },
  { emoji: '🫘', name: 'Lentil or bean bowl', nutrient: 'Iron + fibre', text: 'Fibre and minerals support a more balanced day without relying on processed snacks.' },
  { emoji: '🥜', name: 'Almonds or seeds', nutrient: 'Vitamin E + magnesium', text: 'Vitamin E-rich foods add antioxidant support and magnesium.' },
]

export default function Nicotine() {
  const nav = useNavigate()
  const store = useStore()
  const day = store.getDay()
  const totals = {
    cigarettes: day.cigarettes || 0,
    vapePuffs: day.vapePuffs || 0,
    snus: day.snus || 0,
  }
  const score = totals.cigarettes * 3 + Math.ceil(totals.vapePuffs / 15) + totals.snus * 2
  const intensity = score >= 9 ? 'high' : score >= 4 ? 'moderate' : score > 0 ? 'low' : 'none'
  const message = useMemo(() => supportMessage(intensity), [intensity])

  return (
    <Layout>
      <div className="nicotine-page">
      <TopBar center={<Logo size={24} />} onBack={() => nav('/profile')} />

      <div className="center nicotine-heading">
        <h1 className="h1">Nicotine Tracker</h1>
        <p className="sub" style={{ marginTop: 6 }}>
          Count cigarettes, vape puffs, and snus. Aim to reduce and stop, while keeping nutrition supportive.
        </p>
      </div>

      <div className="card soft nicotine-status-card">
        <div className="row" style={{ alignItems: 'flex-start' }}>
          <div className="icon-circle"><Icon name="heart" size={20} style={{ fill: 'var(--green-500)' }} /></div>
          <div style={{ flex: 1 }}>
            <div className="h3">{message.title}</div>
            <p className="sub" style={{ marginTop: 5 }}>{message.text}</p>
          </div>
        </div>
      </div>

      <div className="grid-3 nicotine-grid">
        {TRACKERS.map((tracker) => (
          <CounterCard
            key={tracker.key}
            tracker={tracker}
            value={totals[tracker.key]}
            onChange={(next) => store.setNicotine(tracker.key, next)}
          />
        ))}
      </div>

      <div className="card nicotine-foods-section">
        <div className="row" style={{ marginBottom: 10 }}>
          <Icon name="sparkle" size={18} style={{ color: 'var(--green-600)' }} />
          <span className="h3">Foods to prioritise today</span>
        </div>
        <p className="sub" style={{ marginBottom: 14 }}>
          The more nicotine you log, the more SimpleVit will prioritise vitamin C and antioxidant-rich foods in meal ideas.
        </p>
        <div className="grid-2 nicotine-food-grid">
          {SUPPORT_FOODS.map((food) => (
            <div key={food.name} className="card soft flat nicotine-food-card">
              <div className="nicotine-food-content">
                <span className="nicotine-food-emoji">{food.emoji}</span>
                <div className="nicotine-food-copy">
                  <div className="h3" style={{ fontSize: 14 }}>{food.name}</div>
                  <div className="chip" style={{ margin: '6px 0' }}>{food.nutrient}</div>
                  <p className="note">{food.text}</p>
                </div>
              </div>
            </div>
          ))}
        </div>
      </div>

      <button className="btn btn-primary" onClick={() => nav('/recommendations')}>
        See nutrition recommendations <Icon name="next" size={18} />
      </button>

      <div style={{ marginTop: 16 }}>
        <Disclaimer>
          Food cannot undo harm from cigarettes, vaping, or snus. Reducing and stopping nicotine is the best health step; consider professional support if you need help quitting.
        </Disclaimer>
      </div>
      </div>
    </Layout>
  )
}

function CounterCard({ tracker, value, onChange }) {
  return (
    <div className="card nicotine-counter-card">
      <div className="nicotine-counter-heading">
        <div className="icon-circle"><Icon name={tracker.icon} size={20} /></div>
        <div className="nicotine-counter-label">
          <div className="h3">{tracker.label}</div>
          <div className="note">{tracker.unit} today</div>
        </div>
      </div>
      <div className="nicotine-counter-controls">
        <div className="h1 nicotine-counter-value">{value}</div>
        <div className="row nicotine-counter-buttons">
          <button className="icon-btn" aria-label={`Decrease ${tracker.label}`} onClick={() => onChange(value - tracker.step)}><Icon name="minus" size={18} /></button>
          <button className="icon-btn" aria-label={`Increase ${tracker.label}`} onClick={() => onChange(value + tracker.step)}><Icon name="plus" size={18} /></button>
        </div>
      </div>
    </div>
  )
}

function supportMessage(intensity) {
  if (intensity === 'high') {
    return {
      title: 'High nicotine logged today',
      text: 'Try to pause, reduce the next use, and prioritise vitamin C-rich fruit, greens, beans, nuts, and seeds today.',
    }
  }
  if (intensity === 'moderate') {
    return {
      title: 'Nicotine logged today',
      text: 'Small reductions matter. SimpleVit will boost vitamin C and antioxidant food suggestions for the rest of the day.',
    }
  }
  if (intensity === 'low') {
    return {
      title: 'A small amount logged',
      text: 'Good moment to stop for the day if you can. Add fruit or greens to support your nutrient coverage.',
    }
  }
  return {
    title: 'No nicotine logged today',
    text: 'Nice. Keep focusing on colourful foods, hydration, and steady nutrition.',
  }
}
