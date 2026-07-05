import { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import Layout, { TopBar } from '../components/Layout'
import { Logo, Empty } from '../components/ui'
import Icon from '../components/Icon'
import { useStore } from '../lib/store'
import { sumNutrients, checkFood, recommend } from '../lib/ai'
import { parseAndAnalyzeMeal } from '../services/nutritionService'

const EXAMPLES = ['200g salmon with rice and broccoli', '1 steak, 2 eggs, and orange juice', 'turkey sandwich']

export default function LogFood() {
  const nav = useNavigate()
  const store = useStore()
  const profile = store.state.profile || {}
  const [text, setText] = useState('')
  const [loading, setLoading] = useState(false)
  const [items, setItems] = useState(null)
  const [added, setAdded] = useState(false)
  const [nextMeal, setNextMeal] = useState(null)

  async function analyze() {
    if (!text.trim()) return
    setLoading(true)
    setItems(null)
    setAdded(false)
    setNextMeal(null)
    try {
      const detected = await parseAndAnalyzeMeal(text)
      setItems(detected)
    } finally {
      setLoading(false)
    }
  }

  function addToday() {
    if (!items?.length) return
    const currentDay = store.getDay()
    store.addLogs(items)
    const updatedTotals = sumNutrients([...currentDay.logs, ...items])
    setNextMeal(recommend(updatedTotals, profile, 1, { ...currentDay, logs: [...currentDay.logs, ...items] })[0])
    setAdded(true)
  }

  const totals = items ? sumNutrients(items) : null

  return (
    <Layout>
      <TopBar center={<Logo size={24} />} onBack={() => nav('/dashboard')} />
      <div className="center" style={{ marginBottom: 18 }}>
        <h1 className="h1">Log Food</h1>
        <p className="sub" style={{ marginTop: 6 }}>Describe your meal in your own words and let AI do the rest. 🌱</p>
      </div>

      <div className="card" style={{ marginBottom: 18 }}>
        <label className="field-label" style={{ color: 'var(--green-700)' }}>What did you eat?</label>
        <textarea className="textarea" placeholder="e.g. 200g salmon with rice and broccoli" value={text} onChange={(e) => setText(e.target.value)} />
        <div className="row" style={{ justifyContent: 'flex-end', marginTop: 10 }}>
          <button className="icon-btn" title="Voice (demo)"><Icon name="mic" size={18} /></button>
          <button className="icon-btn" title="Scan (demo)"><Icon name="scan" size={18} /></button>
        </div>
        <button className="btn btn-primary" style={{ marginTop: 12 }} onClick={analyze} disabled={!text.trim() || loading}>
          {loading ? <><span className="spinner" /> Analyzing…</> : <><Icon name="sparkle" size={18} /> Analyze Food</>}
        </button>
        {!items && !loading && (
          <div className="row" style={{ flexWrap: 'wrap', gap: 8, marginTop: 12 }}>
            {EXAMPLES.map((ex) => (
              <button key={ex} className="chip gray" onClick={() => setText(ex)}>{ex}</button>
            ))}
          </div>
        )}
      </div>

      {loading && (
        <div className="card center fade-in"><span className="spinner green" style={{ margin: '0 auto 10px' }} /><div className="sub">Breaking your meal into foods and estimating nutrients…</div></div>
      )}

      {items && items.length === 0 && (
        <Empty emoji="🤔" title="Couldn't recognise that" text="Try common foods like chicken, rice, eggs, oats, spinach, banana, yoghurt…" />
      )}

      {items && items.length > 0 && (
        <div className="fade-in">
          <div className="row" style={{ marginBottom: 4 }}>
            <Icon name="sparkle" size={17} style={{ color: 'var(--green-600)' }} />
            <span className="section-title">Detected foods</span>
          </div>
          <p className="note" style={{ marginBottom: 12 }}>We found {items.length} item{items.length > 1 ? 's' : ''}</p>

          <div className="gap-14">
            {items.map((it) => <FoodCard key={it.id} item={it} profile={profile} />)}
          </div>

          {/* Totals */}
          <div className="card soft" style={{ marginTop: 14 }}>
            <div className="row">
              <div className="icon-circle sm"><Icon name="chart" size={16} /></div>
              <div style={{ flex: 1 }}>
                <div className="h3">Total</div>
                <div className="note">{items.length} item{items.length > 1 ? 's' : ''}</div>
              </div>
            </div>
            <div className="grid-4" style={{ marginTop: 12, textAlign: 'center' }}>
              <Tot v={Math.round(totals.calories)} l="kcal" />
              <Tot v={round(totals.protein)} l="Protein" u="g" />
              <Tot v={round(totals.carbohydrates)} l="Carbs" u="g" />
              <Tot v={round(totals.fibre)} l="Fibre" u="g" />
            </div>
          </div>

          <button className="btn btn-primary" style={{ marginTop: 16 }} onClick={addToday} disabled={added}>
            {added ? <><Icon name="check" size={18} /> Added!</> : <><Icon name="check" size={18} /> Add to Today</>}
          </button>
        </div>
      )}

      {nextMeal && (
        <div className="modal-backdrop">
          <div className="modal-card fade-in">
            <div className="between" style={{ alignItems: 'flex-start', marginBottom: 10 }}>
              <div>
                <div className="note text-green">Based on what you still need</div>
                <h2 className="h2">Try this next</h2>
              </div>
              <button className="icon-btn" onClick={() => setNextMeal(null)}><Icon name="x" size={18} /></button>
            </div>
            <div className="row" style={{ alignItems: 'flex-start', gap: 14 }}>
              <div style={{ width: 70, height: 70, borderRadius: 18, background: 'var(--green-50)', display: 'grid', placeItems: 'center', fontSize: 38, flexShrink: 0 }}>{nextMeal.emoji}</div>
              <div style={{ flex: 1 }}>
                <div className="h3">{nextMeal.name}</div>
                <div className="note" style={{ marginTop: 3 }}>{nextMeal.portion}</div>
                <div className="row" style={{ flexWrap: 'wrap', gap: 6, marginTop: 8 }}>
                  {nextMeal.nutrientLabels.slice(0, 4).map((n) => <span key={n} className="chip">{n}</span>)}
                </div>
              </div>
            </div>
            <p className="sub" style={{ marginTop: 12 }}>{nextMeal.reason}</p>
            {nextMeal.warnings?.length > 0 && (
              <div className="disclaimer" style={{ marginTop: 12, background: 'var(--amber-soft)', borderColor: 'transparent', color: '#8a5e12' }}>
                <Icon name="info" size={16} style={{ flexShrink: 0 }} /> {nextMeal.warnings[0]}
              </div>
            )}
            <div className="grid-2" style={{ marginTop: 16 }}>
              <button className="btn btn-outline btn-sm" style={{ width: '100%' }} onClick={() => nav('/dashboard')}>Dashboard</button>
              <button className="btn btn-primary btn-sm" style={{ width: '100%' }} onClick={() => nav('/recommendations')}>More ideas</button>
            </div>
          </div>
        </div>
      )}
    </Layout>
  )
}

function FoodCard({ item, profile }) {
  const [open, setOpen] = useState(false)
  const check = checkFood(item.tags, profile)
  const macros = [
    ['Protein', item.nutrients.protein, 'g', 'var(--green-600)'],
    ['Carbs', item.nutrients.carbohydrates, 'g', 'var(--orange)'],
    ['Fat', item.nutrients.fat, 'g', 'var(--amber)'],
    ['Fibre', item.nutrients.fibre, 'g', 'var(--green-600)'],
  ]
  const micros = topMicros(item)
  return (
    <div className="card">
      <div className="row" style={{ alignItems: 'flex-start' }}>
        <div style={{ width: 54, height: 54, borderRadius: 14, background: 'var(--green-50)', display: 'grid', placeItems: 'center', fontSize: 28, flexShrink: 0 }}>{item.emoji}</div>
        <div style={{ flex: 1 }}>
          <div className="between">
            <div>
              <div className="h3">{item.name}</div>
              <div className="note">{item.portion}</div>
            </div>
            <button className="row" onClick={() => setOpen(!open)}>
              <div style={{ textAlign: 'right' }}>
                <div className="h3" style={{ color: 'var(--green-800)' }}>{Math.round(item.nutrients.calories)}</div>
                <div className="note">kcal</div>
              </div>
              <Icon name={open ? 'chevronDown' : 'chevron'} size={16} />
            </button>
          </div>
        </div>
      </div>

      <div className="grid-4" style={{ marginTop: 12 }}>
        {macros.map(([l, v, u, c]) => (
          <div key={l} style={{ textAlign: 'center' }}>
            <div style={{ fontWeight: 700, color: 'var(--ink)' }}>{round(v)}{u}</div>
            <div className="note" style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 4 }}>
              <span style={{ width: 6, height: 6, borderRadius: 999, background: c }} />{l}
            </div>
          </div>
        ))}
      </div>

      <div className="row" style={{ flexWrap: 'wrap', gap: 6, marginTop: 12 }}>
        {micros.map((m) => <span key={m.key} className="chip">{m.short}</span>)}
      </div>
      <div className="note" style={{ marginTop: 10 }}>{item.sourceLabel || 'Nutrition data from USDA FoodData Central where available.'}</div>

      {!check.ok && (
        <div className="disclaimer" style={{ marginTop: 10, background: 'var(--orange-soft)', borderColor: 'transparent', color: '#9a4a24' }}>
          <Icon name="info" size={16} style={{ flexShrink: 0 }} /> Heads up: {check.conflicts.join(', ')} based on your preferences.
        </div>
      )}

      {open && (
        <div className="fade-in" style={{ marginTop: 12, borderTop: '1px solid var(--line)', paddingTop: 12 }}>
          <div className="grid-2 gap-6">
            {allMicros(item.nutrients).map((m) => (
              <div key={m.key} className="between"><span className="note">{m.label}</span><span style={{ fontWeight: 600, fontSize: 13 }}>{round(m.value)}{m.unit}</span></div>
            ))}
          </div>
        </div>
      )}
    </div>
  )
}

function Tot({ v, l, u }) {
  return (
    <div>
      <div className="h3" style={{ color: 'var(--green-800)' }}>{v}{u || ''}</div>
      <div className="note">{l}</div>
    </div>
  )
}

import { NUTRIENTS } from '../data/nutrients'
function topMicros(item) {
  const priority = priorityKeys(item)
  const byPriority = priority
    .map((key) => NUTRIENTS.find((n) => n.key === key))
    .filter((n) => n && item.nutrients[n.key] > 0)
  const remaining = NUTRIENTS.filter((n) =>
    (n.group === 'vitamin' || n.group === 'mineral' || n.group === 'fattyAcid') &&
    item.nutrients[n.key] > 0 &&
    !byPriority.find((p) => p.key === n.key),
  )
  return [...byPriority, ...remaining].slice(0, 6)
}
function allMicros(nutrients) {
  return NUTRIENTS.filter((n) => (n.group === 'vitamin' || n.group === 'mineral' || n.group === 'fattyAcid') && nutrients[n.key] > 0)
    .map((n) => ({ ...n, value: nutrients[n.key] }))
}
function round(v) { return Math.round(v * 10) / 10 }

function priorityKeys(item) {
  const name = item.name.toLowerCase()
  if (name.includes('salmon')) return ['omega3', 'EPA', 'DHA', 'vitaminD', 'vitaminB12', 'selenium', 'potassium', 'phosphorus']
  if (name.includes('steak') || name.includes('beef')) return ['saturatedFat', 'iron', 'zinc', 'vitaminB12', 'selenium']
  if (name.includes('chicken')) return ['vitaminB3', 'vitaminB6', 'phosphorus', 'selenium']
  if (name.includes('spinach')) return ['vitaminK', 'vitaminA', 'vitaminB9', 'iron', 'magnesium', 'potassium', 'fibre']
  if (name.includes('orange')) return ['vitaminC', 'potassium', 'fibre', 'sugar']
  return ['omega3', 'vitaminD', 'vitaminB12', 'iron', 'calcium', 'magnesium', 'zinc', 'potassium', 'fibre']
}
