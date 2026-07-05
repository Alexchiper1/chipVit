import { useEffect, useMemo, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import Layout from '../components/Layout'
import { Logo, Bar, ScoreRing, SectionHead } from '../components/ui'
import Icon from '../components/Icon'
import { useStore, useToday } from '../lib/store'
import { analyzeDay, buildSummary, dayScore, sumNutrients } from '../lib/ai'
import { NUTRIENTS, NUTRIENT_MAP } from '../data/nutrients'

// Which nutrients to feature as big tiles
const FEATURED = ['protein', 'fibre', 'vitC', 'iron', 'calcium', 'vitD']

export default function Dashboard() {
  const nav = useNavigate()
  const store = useStore()
  const state = store.state
  const { day, totals } = useToday()
  const profile = state.profile || {}
  const name = (profile.name || 'there').split(' ')[0]
  const [showReminder, setShowReminder] = useState(false)

  const { rows, low, high, targets } = analyzeDay(totals, profile)
  const rowMap = Object.fromEntries(rows.map((r) => [r.key, r]))
  const summary = buildSummary(totals, profile)
  const score = dayScore(totals, profile)
  const hasData = day.logs.length > 0
  const reminder = useMemo(() => buildThreeDayReminder(state.days, profile), [state.days, profile])

  useEffect(() => {
    if (!reminder) return
    const key = `simplevit_reminder_${reminder.key}_${reminder.range}`
    if (sessionStorage.getItem(key)) return
    setShowReminder(true)
  }, [reminder])

  function dismissReminder() {
    if (reminder) sessionStorage.setItem(`simplevit_reminder_${reminder.key}_${reminder.range}`, '1')
    setShowReminder(false)
  }

  const hour = new Date().getHours()
  const greet = hour < 12 ? 'Good morning' : hour < 18 ? 'Good afternoon' : 'Good evening'
  const dateLabel = new Date().toLocaleDateString('en-GB', { month: 'short', day: 'numeric' })

  const calPct = Math.min(100, Math.round((totals.calories / targets.calories) * 100))
  const waterGoal = 2.5
  const waterPct = Math.min(100, Math.round((day.water / waterGoal) * 100))

  return (
    <Layout>
      <div className="between" style={{ marginBottom: 14 }}>
        <Logo size={26} />
        <button className="icon-btn" onClick={() => nav('/settings')}><Icon name="bell" size={20} /></button>
      </div>

      <div className="row" style={{ marginBottom: 16 }}>
        <div className="icon-circle"><Icon name="leaf" size={22} /></div>
        <div style={{ flex: 1 }}>
          <div className="h2" style={{ fontSize: 19 }}>{greet}, {name}! 👋</div>
          <div className="sub">Here's your nutrition overview for today.</div>
        </div>
        <div className="card" style={{ padding: '8px 12px', textAlign: 'center' }}>
          <Icon name="calendar" size={18} style={{ color: 'var(--green-600)' }} />
          <div className="note" style={{ fontWeight: 700, color: 'var(--green-700)' }}>{dateLabel}</div>
        </div>
      </div>

      {/* Calories hero */}
      <div className="card fade-in" style={{ marginBottom: 18, overflow: 'hidden', position: 'relative' }}>
        <div className="between" style={{ alignItems: 'flex-start' }}>
          <div>
            <div className="note">Calories consumed today</div>
            <div style={{ display: 'flex', alignItems: 'baseline', gap: 6, margin: '4px 0' }}>
              <span className="h1" style={{ color: 'var(--green-800)' }}>{Math.round(totals.calories).toLocaleString()}</span>
              <span className="sub">kcal</span>
            </div>
            <div className="note">Goal: {targets.calories.toLocaleString()} kcal</div>
          </div>
          <div style={{ fontSize: 52 }}>🥗</div>
        </div>
        <div className="row" style={{ marginTop: 10 }}>
          <div style={{ flex: 1 }}><Bar value={calPct} tone="good" /></div>
          <span className="text-green">{calPct}%</span>
        </div>
      </div>

      {!hasData && (
        <div className="card soft center" style={{ marginBottom: 18 }}>
          <div style={{ fontSize: 34 }}>🍽️</div>
          <div className="h3" style={{ margin: '6px 0 2px' }}>No meals logged yet</div>
          <div className="sub" style={{ marginBottom: 12 }}>Log your first meal to see your nutrient breakdown.</div>
          <button className="btn btn-primary" onClick={() => nav('/log')}><Icon name="plus" size={18} /> Log food</button>
        </div>
      )}

      <SectionHead title="Nutrient intake" action="See details" onAction={() => nav('/history')} />
      <div className="grid-2" style={{ gap: 12, marginBottom: 12 }}>
        {FEATURED.map((key) => <NutrientTile key={key} row={rowMap[key]} />)}
      </div>

      {/* Water + Score row */}
      <div className="grid-2" style={{ marginBottom: 18 }}>
        <div className="card">
          <div className="row"><div className="icon-circle sm blue"><Icon name="drop" size={16} /></div><span className="h3">Water</span></div>
          <div style={{ display: 'flex', alignItems: 'baseline', gap: 4, margin: '8px 0 6px' }}>
            <span className="h2" style={{ color: 'var(--blue)' }}>{day.water.toFixed(1)}</span><span className="sub">/ {waterGoal}L</span>
          </div>
          <Bar value={waterPct} tone="blue" thin />
          <button className="btn btn-ghost btn-sm" style={{ width: '100%', marginTop: 10 }} onClick={() => store.addWater(0.25)}>
            <Icon name="plus" size={14} /> Add 250ml
          </button>
        </div>
        <div className="card" style={{ textAlign: 'center' }}>
          <div className="note" style={{ marginBottom: 4 }}>Overall Score</div>
          <ScoreRing score={score} label={score >= 80 ? 'Great job!' : score >= 60 ? 'Good going' : 'Keep it up'} />
        </div>
      </div>

      {/* Low / High */}
      <div className="grid-2" style={{ marginBottom: 18, alignItems: 'start' }}>
        <div className="card">
          <div className="row" style={{ marginBottom: 10, color: 'var(--orange)' }}><Icon name="arrowDown" size={17} /><span className="h3" style={{ color: 'var(--orange)' }}>Nutrients low</span></div>
          <div className="gap-10">
            {low.slice(0, 3).map((r) => <MiniRow key={r.key} row={r} tone="low" />)}
            {low.length === 0 && <div className="note">Nothing low — nice balance! 🎉</div>}
          </div>
        </div>
        <div className="card">
          <div className="row" style={{ marginBottom: 10, color: 'var(--green-600)' }}><Icon name="arrowUp" size={17} /><span className="h3" style={{ color: 'var(--green-600)' }}>Nutrients high</span></div>
          <div className="gap-10">
            {high.slice(0, 3).map((r) => <MiniRow key={r.key} row={r} tone="good" />)}
            {high.length === 0 && <div className="note">Log more to see your highs.</div>}
          </div>
        </div>
      </div>

      {/* AI summary */}
      <div className="card soft" style={{ marginBottom: 8 }}>
        <div className="row" style={{ marginBottom: 8 }}>
          <Icon name="sparkle" size={18} style={{ color: 'var(--green-600)' }} />
          <span className="h3">AI nutrition summary</span>
        </div>
        <p style={{ color: '#3f5147', fontSize: 14.5, lineHeight: 1.55 }}>{summary}</p>
        <button className="btn btn-primary btn-sm" style={{ width: '100%', marginTop: 12 }} onClick={() => nav('/recommendations')}>
          See what to eat next <Icon name="next" size={16} />
        </button>
      </div>

      {showReminder && reminder && (
        <div className="modal-backdrop">
          <div className="modal-card fade-in">
            <div className="between" style={{ alignItems: 'flex-start', marginBottom: 10 }}>
              <div>
                <div className="note text-orange">3-day nutrition reminder</div>
                <h2 className="h2">{reminder.label} has been low</h2>
              </div>
              <button className="icon-btn" onClick={dismissReminder}><Icon name="x" size={18} /></button>
            </div>
            <p className="sub">
              Over the last 3 days, your logged meals have been {reminder.missing ? 'missing' : 'low in'} {reminder.label}.
              SimpleVit can suggest foods that help bring it back up.
            </p>
            <div className="card soft" style={{ marginTop: 14 }}>
              <div className="row">
                <span style={{ fontSize: 28 }}>{reminder.icon}</span>
                <div>
                  <div className="h3">Try foods rich in {reminder.label}</div>
                  <div className="note">{reminder.examples}</div>
                </div>
              </div>
            </div>
            <div className="grid-2" style={{ marginTop: 16 }}>
              <button className="btn btn-outline btn-sm" style={{ width: '100%' }} onClick={dismissReminder}>Dismiss</button>
              <button className="btn btn-primary btn-sm" style={{ width: '100%' }} onClick={() => { dismissReminder(); nav('/recommendations') }}>Show ideas</button>
            </div>
          </div>
        </div>
      )}
    </Layout>
  )
}

function dayKeyOffset(daysAgo) {
  const d = new Date()
  d.setDate(d.getDate() - daysAgo)
  return d.toISOString().slice(0, 10)
}

function buildThreeDayReminder(days, profile) {
  const dates = [2, 1, 0].map(dayKeyOffset)
  const hasRecentLogs = dates.some((d) => days[d]?.logs?.length > 0)
  if (!hasRecentLogs) return null

  const rowsByDay = dates.map((d) => {
    const totals = sumNutrients(days[d]?.logs || [])
    return analyzeDay(totals, profile).rows
  })

  const candidates = NUTRIENTS
    .filter((n) => n.group === 'vitamin' || n.group === 'mineral')
    .map((n) => {
      const rows = rowsByDay.map((rows) => rows.find((r) => r.key === n.key))
      const lowEveryDay = rows.every((r) => r && r.rawPct < 50)
      if (!lowEveryDay) return null
      const avgPct = rows.reduce((sum, r) => sum + r.rawPct, 0) / rows.length
      const missing = rows.every((r) => !r.value)
      return { ...n, avgPct, missing }
    })
    .filter(Boolean)
    .sort((a, b) => a.avgPct - b.avgPct)

  const hit = candidates[0]
  if (!hit) return null

  return {
    key: hit.key,
    label: hit.label,
    icon: hit.icon,
    missing: hit.missing,
    range: dates.join('_'),
    examples: nutrientExamples(hit.key),
  }
}

function nutrientExamples(key) {
  return ({
    vitA: 'carrots, sweet potato, spinach, broccoli',
    vitB1: 'oats, beans, lentils, wholemeal bread',
    vitB2: 'milk, yoghurt, eggs, almonds',
    vitB3: 'chicken, tuna, salmon, whole grains',
    vitB5: 'eggs, oats, avocado, chicken',
    vitB6: 'banana, potato, salmon, chicken',
    vitB7: 'eggs, almonds, oats',
    vitB9: 'lentils, spinach, beans, orange',
    vitB12: 'eggs, milk, yoghurt, fish',
    vitC: 'orange, kiwi, broccoli, spinach',
    vitD: 'salmon, eggs, fortified milk or yoghurt',
    vitE: 'almonds, avocado, kiwi, spinach',
    vitK: 'spinach, broccoli, kiwi',
    iron: 'lentils, spinach, tofu, beans, pumpkin seeds',
    calcium: 'yoghurt, milk, tofu, cheese, broccoli',
    magnesium: 'pumpkin seeds, almonds, oats, beans',
    zinc: 'pumpkin seeds, beef, oats, lentils',
    potassium: 'banana, sweet potato, spinach, beans',
  })[key] || 'varied fruit, vegetables, legumes, nuts, seeds, dairy, or fortified foods'
}

// separate to access store hook cleanly
function NutrientTile({ row }) {
  if (!row) return null
  const n = NUTRIENT_MAP[row.key]
  const toneColor = row.status === 'high' ? 'var(--green-600)' : row.status === 'mid' ? 'var(--amber)' : 'var(--orange)'
  return (
    <div className="card" style={{ padding: 14 }}>
      <div className="row" style={{ marginBottom: 8 }}>
        <div className={`icon-circle sm ${row.status === 'low' ? 'orange' : row.status === 'mid' ? 'amber' : ''}`} style={{ fontSize: 16 }}>{n.icon}</div>
        <span className="h3" style={{ fontSize: 14 }}>{n.label}</span>
      </div>
      <div style={{ display: 'flex', alignItems: 'baseline', gap: 3 }}>
        <span className="h2" style={{ fontSize: 22, color: toneColor }}>{fmt(row.value)}</span>
        <span className="note">{n.unit}</span>
      </div>
      <div className="note" style={{ marginBottom: 6 }}>Goal: {fmt(row.target)}{n.unit}</div>
      <Bar value={row.pct} thin />
      <div className="note" style={{ marginTop: 4, color: toneColor, fontWeight: 700 }}>{row.rawPct}%</div>
    </div>
  )
}

function MiniRow({ row, tone }) {
  const n = NUTRIENT_MAP[row.key]
  return (
    <div className="row">
      <span style={{ fontSize: 16 }}>{n.icon}</span>
      <span style={{ flex: '0 0 auto', fontWeight: 600, fontSize: 13, minWidth: 62 }}>{n.label}</span>
      <div style={{ flex: 1 }}><Bar value={row.pct} tone={tone} thin /></div>
      <span className="note" style={{ fontWeight: 700, whiteSpace: 'nowrap' }}>{fmt(row.value)}{n.unit}</span>
    </div>
  )
}

function fmt(v) {
  return v >= 100 ? Math.round(v) : Math.round(v * 10) / 10
}
