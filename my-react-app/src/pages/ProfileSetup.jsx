import { useState } from 'react'
import { useLocation, useNavigate } from 'react-router-dom'
import Layout, { TopBar } from '../components/Layout'
import { Option } from '../components/ui'
import Icon from '../components/Icon'
import { useStore } from '../lib/store'
import { GENDERS, DIETS, ALLERGIES, CONDITIONS, toggle } from '../data/options'

const STEPS = ['Profile', 'Preferences', 'Medical', 'Finish']

export default function ProfileSetup() {
  const nav = useNavigate()
  const loc = useLocation()
  const store = useStore()
  const redirectTo = loc.state?.from || '/dashboard'
  const [step, setStep] = useState(0)
  const [saving, setSaving] = useState(false)
  const [p, setP] = useState(() => ({
    name: store.state.profile?.name || store.state.user?.name || '',
    age: '', gender: '', height: 170, weight: 65,
    diets: [], allergies: [], custom_diet: '', custom_allergies: '', custom_religion: '', conditions: [], custom_condition: '',
    ...store.state.profile,
  }))

  const set = (patch) => setP((prev) => ({ ...prev, ...patch }))

  async function next() {
    if (step < STEPS.length - 1) setStep(step + 1)
    else await finish()
  }
  async function finish() {
    setSaving(true)
    await store.saveProfile({ ...p, age: Number(p.age) || 28 })
    nav(redirectTo, { replace: true })
  }

  const canNext = step !== 0 || (p.name.trim() && p.age && p.gender)

  return (
    <Layout nav={false} deco>
      <TopBar onBack={() => (step === 0 ? nav('/auth') : setStep(step - 1))} />

      {/* Stepper */}
      <div className="row" style={{ justifyContent: 'space-between', marginBottom: 22 }}>
        {STEPS.map((s, i) => (
          <div key={s} className="stack" style={{ alignItems: 'center', flex: 1, position: 'relative' }}>
            {i < STEPS.length - 1 && (
              <div style={{
                position: 'absolute', top: 14, left: '55%', right: '-45%', height: 2,
                background: i < step ? 'var(--green-500)' : 'var(--line)',
              }} />
            )}
            <div style={{
              width: 30, height: 30, borderRadius: 999, display: 'grid', placeItems: 'center',
              fontWeight: 700, fontSize: 13, zIndex: 1,
              background: i <= step ? 'var(--green-500)' : '#fff',
              color: i <= step ? '#fff' : 'var(--muted)',
              border: `2px solid ${i <= step ? 'var(--green-500)' : 'var(--line)'}`,
            }}>{i < step ? '✓' : i + 1}</div>
            <div style={{ fontSize: 11, marginTop: 5, fontWeight: 600, color: i === step ? 'var(--green-700)' : 'var(--muted)' }}>{s}</div>
          </div>
        ))}
      </div>

      {step === 0 && <StepProfile p={p} set={set} />}
      {step === 1 && <StepPrefs p={p} set={set} />}
      {step === 2 && <StepMedical p={p} set={set} />}
      {step === 3 && <StepFinish p={p} />}

      <button className="btn btn-primary" style={{ marginTop: 24 }} onClick={() => { void next() }} disabled={!canNext || saving}>
        {saving ? <span className="spinner" /> : <>{step === STEPS.length - 1 ? 'Start using SimpleVit' : 'Save & Continue'} <Icon name="next" size={18} /></>}
      </button>
      <div className="row" style={{ justifyContent: 'center', marginTop: 14, color: 'var(--muted)', fontSize: 12.5 }}>
        <Icon name="shieldCheck" size={14} /> Your data is private and secure
      </div>
    </Layout>
  )
}

function StepProfile({ p, set }) {
  return (
    <div className="fade-in">
      <h1 className="h1 center">Create Your Profile</h1>
      <p className="sub center" style={{ margin: '8px 0 20px' }}>Help us personalise your nutrition and wellness recommendations.</p>

      <div className="grid-2" style={{ marginBottom: 12 }}>
        <div className="card">
          <label className="field-label"><Icon name="user" size={16} /> Full Name</label>
          <input className="input" placeholder="Your name" value={p.name} onChange={(e) => set({ name: e.target.value })} />
        </div>
        <div className="card">
          <label className="field-label"><Icon name="calendar" size={16} /> Age</label>
          <input className="input" type="number" placeholder="Age" value={p.age} onChange={(e) => set({ age: e.target.value })} />
        </div>
      </div>

      <div className="card" style={{ marginBottom: 12 }}>
        <label className="field-label"><Icon name="user" size={16} /> Gender</label>
        <div className="grid-3 setup-gender-grid">
          {GENDERS.map((g) => (
            <Option key={g.key} selected={p.gender === g.key} onClick={() => set({ gender: g.key })} icon={<Icon name={g.icon} size={18} />}>
              {g.label}
            </Option>
          ))}
        </div>
      </div>

      <div className="grid-2" style={{ marginBottom: 12 }}>
        <div className="card">
          <label className="field-label"><Icon name="ruler" size={16} /> Height</label>
          <div className="row">
            <input className="input" type="number" value={p.height} onChange={(e) => set({ height: e.target.value })} />
            <span className="chip gray">cm</span>
          </div>
        </div>
        <div className="card">
          <label className="field-label"><Icon name="target" size={16} /> Weight</label>
          <div className="row">
            <input className="input" type="number" value={p.weight} onChange={(e) => set({ weight: e.target.value })} />
            <span className="chip gray">kg</span>
          </div>
        </div>
      </div>

      <div className="disclaimer">
        <Icon name="leaf" size={18} style={{ flexShrink: 0, color: 'var(--green-600)' }} />
        SimpleVit focuses on nutrient coverage: vitamins, minerals, macros, hydration, and dietary safety.
      </div>
    </div>
  )
}

function StepPrefs({ p, set }) {
  return (
    <div className="fade-in">
      <h1 className="h1 center">Dietary & Religion</h1>
      <p className="sub center" style={{ margin: '8px 0 8px' }}>Choose the exact rules you'd like us to follow. We never assume based on background.</p>
      <p className="section-title" style={{ marginBottom: 10 }}>Dietary & Religious Preferences</p>
      <div className="grid-2 gap-10 setup-diet-grid" style={{ display: 'grid' }}>
        {DIETS.map((d) => (
          <Option key={d.key} selected={p.diets.includes(d.key)} onClick={() => set({ diets: toggle(p.diets, d.key) })} icon={d.emoji} title={d.label} multi />
        ))}
      </div>
      {p.diets.includes('custom') && (
        <div className="card fade-in custom-exclusion-card">
          <label className="field-label"><Icon name="gear" size={16} /> Foods you do not eat</label>
          <input className="input" placeholder="For example: chicken, pork, lettuce" value={p.custom_diet || ''} onChange={(e) => set({ custom_diet: e.target.value })} />
          <p className="note">Separate multiple foods with commas. Matching meals will not be recommended.</p>
        </div>
      )}

      <p className="section-title" style={{ margin: '20px 0 10px' }}>Allergies & Intolerances</p>
      <div className="grid-3 setup-allergy-grid">
        {ALLERGIES.map((a) => (
          <Option key={a.key} selected={p.allergies.includes(a.key)} onClick={() => set({ allergies: toggle(p.allergies, a.key) })} icon={a.emoji} title={a.label} multi />
        ))}
      </div>
      {p.allergies.includes('custom') && (
        <div className="card fade-in custom-exclusion-card">
          <label className="field-label"><Icon name="medical" size={16} /> Other allergies or intolerances</label>
          <input className="input" placeholder="For example: lettuce, sesame, strawberries" value={p.custom_allergies || ''} onChange={(e) => set({ custom_allergies: e.target.value })} />
          <p className="note">SimpleVit will exclude recommendations containing these ingredients.</p>
        </div>
      )}
      <div className="disclaimer" style={{ marginTop: 16 }}>
        <Icon name="shield" size={18} style={{ flexShrink: 0, color: 'var(--green-600)' }} />
        Your preferences help us tailor meal ideas and make sure they align with your needs.
      </div>
    </div>
  )
}

function StepMedical({ p, set }) {
  return (
    <div className="fade-in">
      <h1 className="h1 center">Medical Conditions</h1>
      <p className="sub center" style={{ margin: '8px 0 18px' }}>Optional. This helps us give safer, smarter recommendations.</p>
      <div className="grid-2 gap-10 setup-medical-grid" style={{ display: 'grid' }}>
        {CONDITIONS.map((c) => (
          <Option key={c.key} selected={p.conditions.includes(c.key)} onClick={() => set({ conditions: toggle(p.conditions, c.key) })} icon={c.emoji} title={c.label} multi />
        ))}
      </div>
      <div className="card" style={{ marginTop: 14 }}>
        <label className="field-label"><Icon name="medical" size={16} /> Add any other condition (optional)</label>
        <input className="input" placeholder="Type your condition…" value={p.custom_condition} onChange={(e) => set({ custom_condition: e.target.value })} />
      </div>
      <div className="disclaimer" style={{ marginTop: 14 }}>
        This is general nutrition guidance, not medical advice. All information is private and secure.
      </div>
    </div>
  )
}

function StepFinish({ p }) {
  const dietLabels = p.diets.map((d) => DIETS.find((x) => x.key === d)?.label).filter(Boolean)
  if (p.diets.includes('custom') && p.custom_diet?.trim()) dietLabels.push(`Avoid: ${p.custom_diet.trim()}`)
  const allergyLabels = p.allergies.map((a) => ALLERGIES.find((x) => x.key === a)?.label).filter(Boolean)
  if (p.allergies.includes('custom') && p.custom_allergies?.trim()) allergyLabels.push(`Avoid: ${p.custom_allergies.trim()}`)
  const summary = [
    ['Diet', dietLabels.length ? dietLabels.join(', ') : 'No restriction'],
    ['Allergies', allergyLabels.length ? allergyLabels.join(', ') : 'None'],
    ['Conditions', p.conditions.length ? p.conditions.map((c) => CONDITIONS.find((x) => x.key === c)?.label).join(', ') : (p.custom_condition || 'None')],
  ]
  return (
    <div className="fade-in center">
      <div style={{ fontSize: 64 }}>🌱</div>
      <h1 className="h1">You're all set, {p.name.split(' ')[0] || 'friend'}!</h1>
      <p className="sub" style={{ margin: '8px 20px 20px' }}>Here's your personalised setup. You can change any of this anytime.</p>
      <div className="card" style={{ textAlign: 'left' }}>
        <div className="gap-10">
          {summary.map(([k, v]) => (
            <div key={k} className="between">
              <span className="note">{k}</span>
              <span style={{ fontWeight: 700, color: 'var(--ink)', fontSize: 13.5, textAlign: 'right', maxWidth: '65%' }}>{v}</span>
            </div>
          ))}
        </div>
      </div>
    </div>
  )
}
