import { useMemo, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import Layout from '../components/Layout'
import { Bar, SectionHead, Empty } from '../components/ui'
import Icon from '../components/Icon'
import { useStore } from '../lib/store'
import { sumNutrients, dayScore, analyzeDay } from '../lib/ai'
import { NUTRIENT_MAP } from '../data/nutrients'

const DOW = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat']
const key = (d) => d.toISOString().slice(0, 10)

export default function History() {
  const nav = useNavigate()
  const { state, getDay } = useStore()
  const profile = state.profile || {}
  const [cursor, setCursor] = useState(() => new Date())
  const [selected, setSelected] = useState(() => key(new Date()))

  const days = state.days
  const monthGrid = useMemo(() => buildMonth(cursor), [cursor])

  // Recent logged days (most recent first)
  const recent = useMemo(() => {
    return Object.keys(days).filter((d) => days[d].logs.length > 0).sort().reverse().slice(0, 3)
      .map((d) => {
        const totals = sumNutrients(days[d].logs)
        return { date: d, score: dayScore(totals, profile), totals }
      })
  }, [days, profile])

  const week = useMemo(() => computeWeek(days, profile), [days, profile])

  const selectedDay = getDay(selected)
  const selectedTotals = sumNutrients(selectedDay.logs)

  return (
    <Layout>
      <div className="between" style={{ marginBottom: 4 }}>
        <div>
          <h1 className="h1">Calendar / History</h1>
          <p className="sub" style={{ marginTop: 4 }}>Track your progress. Build healthy habits.</p>
        </div>
        <div className="icon-btn"><Icon name="calendar" size={20} /></div>
      </div>

      {/* Calendar */}
      <div className="card" style={{ margin: '16px 0' }}>
        <div className="between" style={{ marginBottom: 10 }}>
          <button className="icon-btn" onClick={() => setCursor(shiftMonth(cursor, -1))}><Icon name="back" size={18} /></button>
          <div className="h3">{cursor.toLocaleDateString('en-GB', { month: 'long', year: 'numeric' })}</div>
          <button className="icon-btn" onClick={() => setCursor(shiftMonth(cursor, 1))}><Icon name="next" size={18} /></button>
        </div>
        <div className="grid-7-head">
          {DOW.map((d) => <div key={d} className="note center" style={{ fontWeight: 600 }}>{d}</div>)}
        </div>
        <div className="cal-grid">
          {monthGrid.map((cell, i) => {
            if (!cell) return <div key={i} />
            const k = key(cell)
            const has = days[k]?.logs.length > 0
            const isSel = k === selected
            const isToday = k === key(new Date())
            return (
              <button key={i} className="cal-cell" onClick={() => setSelected(k)} style={{
                background: isSel ? 'var(--green-700)' : isToday ? 'var(--green-50)' : 'transparent',
                color: isSel ? '#fff' : cell.getMonth() === cursor.getMonth() ? 'var(--ink)' : 'var(--muted)',
              }}>
                {cell.getDate()}
                {has && <span className="cal-dot" style={{ background: isSel ? '#fff' : 'var(--green-500)' }} />}
              </button>
            )
          })}
        </div>
      </div>

      {/* Selected day quick view */}
      <div className="card soft" style={{ marginBottom: 18 }}>
        <div className="between">
          <div className="h3">{new Date(selected).toLocaleDateString('en-GB', { weekday: 'long', day: 'numeric', month: 'short' })}</div>
          <span className="chip">{selectedDay.logs.length} meal{selectedDay.logs.length === 1 ? '' : 's'}</span>
        </div>
        {selectedDay.logs.length > 0 ? (
          <div className="row" style={{ flexWrap: 'wrap', gap: 6, marginTop: 10 }}>
            {selectedDay.logs.map((l) => <span key={l.id} className="chip gray">{l.emoji} {l.name}</span>)}
          </div>
        ) : <div className="note" style={{ marginTop: 8 }}>No meals logged this day.</div>}
      </div>

      {/* Recent food logs */}
      <SectionHead title="Recent food logs" action="See all" onAction={() => {}} />
      {recent.length === 0 ? (
        <Empty emoji="📖" title="No history yet" text="Log meals and your days will appear here." />
      ) : (
        <div className="gap-10" style={{ marginBottom: 18 }}>
          {recent.map((r) => <LogRow key={r.date} r={r} onClick={() => setSelected(r.date)} />)}
        </div>
      )}

      {/* Weekly summary */}
      {week && (
        <>
          <div className="card">
            <div className="between" style={{ marginBottom: 12 }}>
              <div className="row"><Icon name="sparkle" size={18} style={{ color: 'var(--green-600)' }} /><span className="h3">This week's summary</span></div>
              <span className="note">{week.range}</span>
            </div>
            <div className="row" style={{ alignItems: 'stretch', gap: 12 }}>
              <div className="center" style={{ flex: '0 0 auto' }}>
                <div className="note text-green">Best day</div>
                <div className="icon-circle" style={{ margin: '6px auto' }}><Icon name="trophy" size={20} /></div>
                <div style={{ fontWeight: 700, fontSize: 13 }}>{week.bestLabel}</div>
                <div className="note text-green">Score {week.bestScore}</div>
              </div>
              <div style={{ width: 1, background: 'var(--line)' }} />
              <div style={{ flex: 1 }}>
                <div className="note" style={{ marginBottom: 8, fontWeight: 700 }}>Nutrient trends</div>
                <div className="gap-10">
                  {week.trends.map((t) => (
                    <div key={t.key} className="row">
                      <span style={{ fontSize: 14 }}>{NUTRIENT_MAP[t.key].icon}</span>
                      <span style={{ fontSize: 12.5, fontWeight: 600, flex: 1 }}>{NUTRIENT_MAP[t.key].label}</span>
                      <span className={`row ${t.low ? 'text-orange' : 'text-green'}`} style={{ fontSize: 12, fontWeight: 700 }}>
                        <Icon name={t.low ? 'arrowDown' : 'arrowUp'} size={13} /> {t.low ? 'Low' : 'Good'}
                      </span>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          </div>

          <div className="card soft" style={{ marginTop: 14 }}>
            <div className="row">
              <div className="icon-circle sm"><Icon name="sparkle" size={16} /></div>
              <p style={{ fontSize: 13.5, color: '#3f5147', lineHeight: 1.5, flex: 1 }}>
                <strong>AI insight:</strong> {week.insight}
              </p>
            </div>
          </div>
        </>
      )}
    </Layout>
  )
}

function LogRow({ r, onClick }) {
  const label = new Date(r.date).toLocaleDateString('en-GB', { weekday: 'short', day: 'numeric', month: 'short' })
  const msg = r.score >= 80 ? 'Great choice!' : r.score >= 70 ? 'Good job' : 'Keep it up'
  const face = r.score >= 80 ? '😊' : r.score >= 70 ? '🙂' : '😌'
  return (
    <button className="card row" style={{ width: '100%', textAlign: 'left' }} onClick={onClick}>
      <div className="stack center" style={{ flex: '0 0 auto', background: 'var(--green-50)', borderRadius: 12, padding: '8px 10px' }}>
        <span className="note text-green" style={{ fontWeight: 700 }}>{label.split(' ')[0]}</span>
        <span className="note">{label.split(' ').slice(1).join(' ')}</span>
      </div>
      <div style={{ flex: 1 }}>
        <div className="h3" style={{ fontSize: 14.5 }}>{msg} {face}</div>
        <div className="note">Score <span className="text-green">{r.score}</span> · {r.totals.calories ? Math.round(r.totals.calories) + ' kcal' : ''}</div>
      </div>
      <Icon name="chevron" size={16} style={{ color: 'var(--muted)' }} />
    </button>
  )
}

/* ---------- calendar helpers ---------- */
function buildMonth(cursor) {
  const first = new Date(cursor.getFullYear(), cursor.getMonth(), 1)
  const start = new Date(first)
  start.setDate(first.getDate() - first.getDay())
  const cells = []
  for (let i = 0; i < 42; i++) {
    const d = new Date(start)
    d.setDate(start.getDate() + i)
    cells.push(d)
  }
  // trim trailing empty week if fully next-month
  return cells
}
function shiftMonth(d, delta) {
  return new Date(d.getFullYear(), d.getMonth() + delta, 1)
}

function computeWeek(days, profile) {
  const list = []
  for (let i = 6; i >= 0; i--) {
    const d = new Date()
    d.setDate(d.getDate() - i)
    const k = key(d)
    const day = days[k]
    if (!day || day.logs.length === 0) continue
    const totals = sumNutrients(day.logs)
    list.push({ date: k, totals, score: dayScore(totals, profile), analysis: analyzeDay(totals, profile) })
  }
  if (list.length === 0) return null

  const best = list.reduce((a, b) => (b.score > a.score ? b : a))
  // Count how often each nutrient was low across the week
  const lowCounts = {}
  list.forEach((e) => e.analysis.low.forEach((r) => { lowCounts[r.key] = (lowCounts[r.key] || 0) + 1 }))
  const trends = Object.entries(lowCounts).sort((a, b) => b[1] - a[1]).slice(0, 3)
    .map(([k]) => ({ key: k, low: true }))
  // pad with a couple of "good" nutrients if fewer than 3 lows
  if (trends.length < 3) {
    const goodPool = ['protein', 'calcium', 'vitC'].filter((k) => !trends.find((t) => t.key === k))
    while (trends.length < 3 && goodPool.length) trends.push({ key: goodPool.shift(), low: false })
  }

  const lowNames = trends.filter((t) => t.low).map((t) => NUTRIENT_MAP[t.key].label)
  const insight = lowNames.length
    ? `This week you were often low on ${listJoin(lowNames)}. Try adding more vegetables, legumes, fruit, and fortified foods next week.`
    : `You're doing great! Keep your meals varied and colourful to stay on track.`

  const start = new Date(list[0].date), end = new Date(list[list.length - 1].date)
  const range = `${start.toLocaleDateString('en-GB', { day: 'numeric', month: 'short' })} – ${end.toLocaleDateString('en-GB', { day: 'numeric', month: 'short' })}`

  return {
    bestScore: best.score,
    bestLabel: new Date(best.date).toLocaleDateString('en-GB', { day: 'numeric', month: 'short' }),
    trends, insight, range,
  }
}

function listJoin(arr) {
  if (arr.length <= 1) return arr.join('')
  return arr.slice(0, -1).join(', ') + ' and ' + arr[arr.length - 1]
}
