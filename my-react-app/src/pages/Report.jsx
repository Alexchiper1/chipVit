import { useMemo } from 'react'
import { useNavigate } from 'react-router-dom'
import Layout, { TopBar } from '../components/Layout'
import Icon from '../components/Icon'
import { Logo } from '../components/ui'
import { useStore } from '../lib/store'
import { analyzeDay, analyzeWeeklyTrends, averageRecordedNutrients, dayScore } from '../lib/ai'
import { NUTRIENT_MAP } from '../data/nutrients'

const REPORT_GROUPS = [
  { title: 'Macros', keys: ['calories', 'protein', 'carbohydrates', 'fat', 'fibre', 'sugar', 'sodium', 'cholesterol'] },
  { title: 'Key vitamins', keys: ['vitaminA', 'vitaminB1', 'vitaminB2', 'vitaminB3', 'vitaminB6', 'vitaminB9', 'vitaminB12', 'vitaminC', 'vitaminD', 'vitaminE', 'vitaminK', 'choline'] },
  { title: 'Key minerals', keys: ['iron', 'calcium', 'magnesium', 'zinc', 'potassium', 'phosphorus', 'selenium', 'iodine'] },
]

const EMPTY_PROFILE = Object.freeze({})

function dateLabel(value) {
  return new Date(value).toLocaleDateString('en-GB', { day: 'numeric', month: 'short', year: 'numeric' })
}

function formatNumber(value) {
  const n = Number(value) || 0
  return n >= 100 ? Math.round(n).toLocaleString() : (Math.round(n * 10) / 10).toLocaleString()
}

function formatNutrient(key, value) {
  if (value == null) return 'Data unavailable'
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
  const { state } = useStore()
  const profile = state.profile || EMPTY_PROFILE
  const entries = useMemo(() => recentEntries(state.days), [state.days])
  const totals = useMemo(() => averageRecordedNutrients(entries.map(([, day]) => day)), [entries])
  const analysis = useMemo(() => analyzeDay(totals, profile), [totals, profile])
  const weekly = useMemo(() => analyzeWeeklyTrends(state.days, profile), [state.days, profile])
  const score = useMemo(() => dayScore(totals, profile), [totals, profile])
  const reportDate = dateLabel(new Date().toISOString())



  const topLow = weekly.low.length ? weekly.low.slice(0, 6) : analysis.low.slice(0, 6)
  const summary = 'Daily averages from recorded days with complete data for each nutrient. Days with missing values are excluded per nutrient, not treated as zero. This report cannot diagnose a deficiency.'



  return (
    <Layout nav={false}>
      <div className="report-page">
        <div className="report-actions">
          <TopBar onBack={() => nav('/profile')} center={<Logo size={24} />} />

          <div className="grid-2" style={{ marginTop: 14 }}>
            <button className="btn btn-outline" onClick={() => nav('/profile')}>Back</button>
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
              <h1>Nutrition report</h1>
              <p>Generated {reportDate}</p>
            </div>
            <div className="report-badge">Free report</div>
          </header>

          <section className="report-section report-summary">
            <div>
              <h2>{profile.name || state.user?.name || 'ChipVit user'}</h2>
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
                    <small>{row.trend ? 'weekly recorded average' : 'recorded daily average'}</small>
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
                      <small>{totals.__coverage[key]} / {entries.length} days · {totals.__complete[key] ? (key === 'calories' ? 'Daily average' : pct) : 'Incomplete coverage'}</small>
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
            ChipVit provides general nutrition guidance only and is not medical advice. Share this report with a qualified dietician or clinician for professional interpretation.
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
