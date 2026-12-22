import { useMemo, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import Layout, { TopBar } from '../components/Layout'
import { Logo, Disclaimer, Empty } from '../components/ui'
import Icon from '../components/Icon'
import { useStore, useToday } from '../lib/store'
import { analyzeWeeklyTrends, recommend, dayScore, DISCLAIMER } from '../lib/ai'

const EMPTY_PROFILE = Object.freeze({})

export default function Recommendations() {
  const nav = useNavigate()
  const { state } = useStore()
  const { day, totals } = useToday()
  const profile = state.profile || EMPTY_PROFILE
  const [saved, setSaved] = useState([])

  const recs = useMemo(() => recommend(totals, profile, 4, day, { days: state.days }), [totals, profile, day, state.days])
  const weekly = useMemo(() => analyzeWeeklyTrends(state.days, profile), [state.days, profile])
  const score = dayScore(totals, profile)

  return (
    <Layout>
      <TopBar center={<Logo size={24} />} onBack={() => nav('/dashboard')}
        right={<span className="pill-score"><Icon name="leaf" size={16} /> {score}</span>} />

      <div className="center" style={{ marginBottom: 16 }}>
        <div className="row" style={{ justifyContent: 'center', gap: 6 }}>
          <Icon name="sparkle" size={22} style={{ color: 'var(--green-600)' }} />
          <h1 className="h1">What to Eat Next</h1>
        </div>
        <p className="sub" style={{ marginTop: 6 }}>Food ideas based on recorded intake and your preferences. Nutrient contributions use the estimated local catalogue; check product labels for allergens.</p>
      </div>

      <div className="gap-18">
        {weekly.low.length > 0 && (
          <div className="card soft">
            <div className="row" style={{ alignItems: 'flex-start' }}>
              <div className="icon-circle sm"><Icon name="calendar" size={16} /></div>
              <div style={{ flex: 1 }}>
                <div className="h3">Weekly gaps considered</div>
                <p className="note" style={{ marginTop: 4 }}>
                  Based on {weekly.loggedDays} logged day{weekly.loggedDays > 1 ? 's' : ''}: {weekly.low.slice(0, 4).map((row) => row.label).join(', ')}.
                </p>
              </div>
            </div>
          </div>
        )}
        {recs.map((r) => (
          <RecCard key={r.name} rec={r} saved={saved.includes(r.name)} onSave={() => setSaved((s) => s.includes(r.name) ? s.filter((x) => x !== r.name) : [...s, r.name])} />
        ))}
        {recs.length === 0 && (
          <Empty emoji="🛡️" title="No matches found" text="Your allergies or diet rules filtered out every meal idea. Try logging more foods or adjusting preferences if something is wrong." />
        )}
      </div>

      <div className="card soft" style={{ marginTop: 18 }}>
        <div className="row">
          <Icon name="sparkle" size={18} style={{ color: 'var(--green-600)' }} />
          <span className="note" style={{ flex: 1 }}>These picks update as you log meals and fill your nutrient gaps.</span>
          <Icon name="next" size={16} style={{ color: 'var(--green-600)' }} />
        </div>
      </div>

      <div style={{ marginTop: 14 }}><Disclaimer>{DISCLAIMER}</Disclaimer></div>
    </Layout>
  )
}

function RecCard({ rec, saved, onSave }) {
  return (
    <div className="card fade-in rec-card">
      <button className="rec-save" onClick={onSave}>
        <Icon name="heart" size={22} style={{ fill: saved ? 'var(--green-500)' : 'none' }} />
      </button>
      <div className="row" style={{ alignItems: 'flex-start', gap: 14 }}>
        <div style={{ width: 88, height: 88, borderRadius: 18, background: 'linear-gradient(135deg,#eaf5ec,#dcefe0)', display: 'grid', placeItems: 'center', fontSize: 44, flexShrink: 0 }}>{rec.emoji}</div>
        <div style={{ flex: 1 }}>
          <div className="between" style={{ alignItems: 'flex-start' }}>
            <div className="h3" style={{ fontSize: 16.5, lineHeight: 1.2 }}>{rec.name}</div>
          </div>
          <div className="row" style={{ marginTop: 4, color: 'var(--green-700)', fontWeight: 600, fontSize: 13 }}>
            <Icon name="bowl" size={15} /> {rec.portion}
          </div>
          <div className="row" style={{ flexWrap: 'wrap', gap: 6, marginTop: 8 }}>
            {rec.nutrientLabels.slice(0, 4).map((n, i) => (
              <span key={n} className={`chip ${i === 2 ? 'blue' : ''}`}>{n}</span>
            ))}
          </div>
        </div>
      </div>

      <p style={{ color: 'var(--text)', fontSize: 13.5, lineHeight: 1.5, marginTop: 12 }}>{rec.reason}</p>

      {rec.warnings?.length > 0 && (
        <div className="disclaimer" style={{ marginTop: 10, background: 'var(--amber-soft)', borderColor: 'transparent', color: '#8a5e12' }}>
          <Icon name="info" size={16} style={{ flexShrink: 0 }} /> {rec.warnings[0]}
        </div>
      )}

      <div className="row" style={{ marginTop: 12, borderTop: '1px dashed var(--line)', paddingTop: 12 }}>
        <div className="row" style={{ flex: 1 }}>
          <Icon name="leaf" size={16} style={{ color: 'var(--green-600)' }} />
          <div><div className="note" style={{ color: 'var(--green-700)', fontWeight: 700 }}>Fits your diet</div><div className="note">{rec.fits}</div></div>
        </div>
        <div style={{ width: 1, height: 28, background: 'var(--line)' }} />
        <div className="row" style={{ flex: 1, paddingLeft: 12 }}>
          <Icon name="shieldCheck" size={16} style={{ color: rec.allergenSafe ? 'var(--green-600)' : 'var(--orange)' }} />
          <div>
            <div className="note" style={{ color: rec.allergenSafe ? 'var(--green-700)' : 'var(--orange)', fontWeight: 700 }}>{rec.allergenSafe ? 'Check ingredients' : 'Check labels'}</div>
            <div className="note">{rec.allergenSafe ? 'Verify allergens on the label.' : rec.conflicts.join(', ')}</div>
          </div>
        </div>
      </div>
    </div>
  )
}
