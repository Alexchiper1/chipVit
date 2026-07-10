import { useEffect, useMemo } from 'react'
import { useNavigate, useSearchParams } from 'react-router-dom'
import Layout, { TopBar } from '../components/Layout'
import Icon from '../components/Icon'
import { Logo } from '../components/ui'
import { useStore } from '../lib/store'
import { analyzeDay, analyzeWeeklyTrends, buildSummary, dayScore, sumNutrients } from '../lib/ai'
import { NUTRIENT_MAP } from '../data/nutrients'

const REPORT_GROUPS = [
  { title: 'Macros', keys: ['calories', 'protein', 'carbohydrates', 'fat', 'fibre', 'sugar', 'sodium', 'cholesterol'] },
  { title: 'Key vitamins', keys: ['vitaminA', 'vitaminB1', 'vitaminB2', 'vitaminB3', 'vitaminB6', 'vitaminB9', 'vitaminB12', 'vitaminC', 'vitaminD', 'vitaminE', 'vitaminK', 'choline'] },
  { title: 'Key minerals', keys: ['iron', 'calcium', 'magnesium', 'zinc', 'potassium', 'phosphorus', 'selenium', 'iodine'] },
]

const EMPTY_PROFILE = Object.freeze({})
const REPORT_UNLOCK_KEY = 'simplevit_dietician_report_unlocked_v1'
const reportUrl = import.meta.env.VITE_DIETICIAN_REPORT_URL

function dateLabel(value) {
  return new Date(value).toLocaleDateString('en-GB', { day: 'numeric', month: 'short', year: 'numeric' })
}

function formatNumber(value) {
  const n = Number(value) || 0
  return n >= 100 ? Math.round(n).toLocaleString() : (Math.round(n * 10) / 10).toLocaleString()
}

function formatNutrient(key, value) {
  const nutrient = NUTRIENT_MAP[key]
  if (!nutrient) return formatNumber(value)
  return `${formatNumber(value)} ${nutrient.unit}`
}

function listValue(items = [], custom = '') {
  const all = [...items, custom].filter(Boolean)
  return all.length ? all.join(', ') : 'None recorded'
}

function recentEntries(days = {}) {
  return Object.entries(days)
    .filter(([, day]) => Array.isArray(day.logs) && day.logs.length > 0)
    .sort(([a], [b]) => b.localeCompare(a))
    .slice(0, 14)
}

export default function Report() {
  const nav = useNavigate()
  const [params] = useSearchParams()
  const { state } = useStore()
  const profile = state.profile || EMPTY_PROFILE
  const paid = params.get('paid') === '1'
  const unlocked = paid || localStorage.getItem(REPORT_UNLOCK_KEY) === '1'
  const entries = useMemo(() => recentEntries(state.days), [state.days])
  const allLogs = useMemo(() => entries.flatMap(([, day]) => day.logs || []), [entries])
  const totals = useMemo(() => sumNutrients(allLogs), [allLogs])
  const analysis = useMemo(() => analyzeDay(totals, profile), [totals, profile])
  const weekly = useMemo(() => analyzeWeeklyTrends(state.days, profile), [state.days, profile])
  const score = useMemo(() => dayScore(totals, profile), [totals, profile])
  const reportDate = dateLabel(new Date().toISOString())

  useEffect(() => {
    if (paid) localStorage.setItem(REPORT_UNLOCK_KEY, '1')
  }, [paid])

  const topLow = weekly.low.length ? weekly.low.slice(0, 6) : analysis.low.slice(0, 6)
  const summary = buildSummary(totals, profile)

  if (!unlocked) {
    return (
      <Layout nav={false}>
        <div className="report-page">
          <TopBar onBack={() => nav('/support')} center={<Logo size={24} />} />
          <div className="report-paywall card">
            <div className="icon-circle" style={{ margin: '0 auto 14px' }}><Icon name="lock" size={24} /></div>
            <h1 className="h1">Pay to unlock your PDF report</h1>
            <p className="sub" style={{ marginTop: 8 }}>
              The SimpleVit app stays free. The polished dietician-ready report is a paid add-on.
            </p>
            <div className="report-price">EUR 14.99</div>
            <button
              className="btn btn-primary"
              onClick={() => {
                if (reportUrl) window.location.href = reportUrl
                else nav('/support')
              }}
            >
              Pay EUR 14.99 <Icon name="next" size={18} />
            </button>
            <p className="note" style={{ marginTop: 12 }}>
              After payment, Stripe should return here and unlock the download.
            </p>
          </div>
        </div>
      </Layout>
    )
  }

  return (
    <Layout nav={false}>
      <div className="report-page">
        <div className="report-actions">
          <TopBar onBack={() => nav('/support')} center={<Logo size={24} />} />
          {paid && (
            <div className="report-paid-banner">
              <Icon name="check" size={20} />
              <span>Payment complete. Your report is unlocked below.</span>
            </div>
          )}
          <div className="grid-2" style={{ marginTop: 14 }}>
            <button className="btn btn-outline" onClick={() => nav('/support')}>Back</button>
            <button className="btn btn-primary" onClick={() => window.print()}>
              Download PDF <Icon name="next" size={18} />
            </button>
          </div>
          <p className="note center" style={{ marginTop: 10 }}>
            If your browser opens a print window, choose "Save as PDF".
          </p>
        </div>

        <article className="report-document">
          <header className="report-header">
            <div>
              <Logo size={28} />
              <h1>Dietician-ready nutrition report</h1>
              <p>Generated {reportDate}</p>
            </div>
            <div className="report-badge">Paid report</div>
          </header>

          <section className="report-section report-summary">
            <div>
              <h2>{profile.name || state.user?.name || 'SimpleVit user'}</h2>
              <p>{summary}</p>
            </div>
            <div className="report-score">
              <strong>{score}</strong>
              <span>nutrition score</span>
            </div>
          </section>

          <section className="report-grid">
            <Info label="Email" value={state.user?.email || 'Not recorded'} />
            <Info label="Age" value={profile.age ? `${profile.age}` : 'Not recorded'} />
            <Info label="Gender" value={profile.gender || 'Not recorded'} />
            <Info label="Height / weight" value={`${profile.height || '-'} cm / ${profile.weight || '-'} kg`} />
          </section>

          <section className="report-section">
            <h2>Preferences and safety notes</h2>
            <div className="report-grid">
              <Info label="Diet / religion" value={listValue(profile.diets, profile.custom_diet || profile.custom_religion)} />
              <Info label="Allergies / avoid" value={listValue(profile.allergies, profile.custom_allergies)} />
              <Info label="Medical notes" value={listValue(profile.conditions, profile.custom_condition)} />
              <Info label="Logged days used" value={`${entries.length} day${entries.length === 1 ? '' : 's'}`} />
            </div>
          </section>

          <section className="report-section">
            <h2>Priority nutrient gaps</h2>
            {topLow.length ? (
              <div className="report-gap-list">
                {topLow.map((row) => (
                  <div key={row.key} className="report-gap">
                    <span>{row.label}</span>
                    <strong>{Math.round(row.rawPct)}%</strong>
                    <small>{row.trend ? 'weekly average' : 'current logged total'}</small>
                  </div>
                ))}
              </div>
            ) : (
              <p>No major nutrient gaps found from the current logged data.</p>
            )}
          </section>

          {REPORT_GROUPS.map((group) => (
            <section className="report-section" key={group.title}>
              <h2>{group.title}</h2>
              <div className="report-nutrient-table">
                {group.keys.map((key) => {
                  const nutrient = NUTRIENT_MAP[key]
                  if (!nutrient) return null
                  const row = analysis.rows.find((item) => item.key === key)
                  const pct = row?.target ? `${Math.round(row.rawPct)}% of target` : row?.isCap ? `${Math.round(row.rawPct)}% of limit` : 'Tracked'
                  return (
                    <div className="report-nutrient-row" key={key}>
                      <span>{nutrient.label}</span>
                      <strong>{formatNutrient(key, totals[key])}</strong>
                      <small>{key === 'calories' ? 'Total logged' : pct}</small>
                    </div>
                  )
                })}
              </div>
            </section>
          ))}

          <section className="report-section">
            <h2>Recent meal history</h2>
            {entries.length ? (
              <div className="report-meals">
                {entries.map(([date, day]) => (
                  <div className="report-meal-day" key={date}>
                    <h3>{dateLabel(date)}</h3>
                    {(day.logs || []).map((log) => (
                      <p key={log.id || `${date}-${log.name}`}>{log.name} - {log.portion || `${log.grams || 0} g`}</p>
                    ))}
                  </div>
                ))}
              </div>
            ) : (
              <p>No meals have been logged yet.</p>
            )}
          </section>

          <footer className="report-footer">
            SimpleVit provides general nutrition guidance only and is not medical advice. Share this report with a qualified dietician or clinician for professional interpretation.
          </footer>
        </article>
      </div>
    </Layout>
  )
}

function Info({ label, value }) {
  return (
    <div className="report-info">
      <span>{label}</span>
      <strong>{value}</strong>
    </div>
  )
}
