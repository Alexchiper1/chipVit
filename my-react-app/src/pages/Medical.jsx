import { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import Layout, { TopBar } from '../components/Layout'
import { Logo, Option, Disclaimer } from '../components/ui'
import Icon from '../components/Icon'
import { useStore } from '../lib/store'
import { CONDITIONS, toggle } from '../data/options'
import { MEDICAL_TIPS, DISCLAIMER } from '../lib/ai'

export default function Medical() {
  const nav = useNavigate()
  const store = useStore()
  const p = store.state.profile || {}
  const [conditions, setConditions] = useState(p.conditions || [])
  const [custom, setCustom] = useState(p.custom_condition || '')
  const [saved, setSaved] = useState(false)

  async function save() {
    await store.saveProfile({ conditions, custom_condition: custom })
    setSaved(true)
    setTimeout(() => nav('/profile'), 700)
  }

  const activeTips = conditions.filter((c) => MEDICAL_TIPS[c])

  return (
    <Layout>
      <div className="editor-page">
      <TopBar center={<Logo size={24} />} onBack={() => nav('/profile')} />
      <div className="center" style={{ marginBottom: 18 }}>
        <h1 className="h1">Medical Conditions</h1>
        <p className="sub" style={{ marginTop: 6 }}>Select any that apply. This helps us give safer, smarter recommendations. 🌱</p>
      </div>

      <div className="editor-option-grid">
        {CONDITIONS.map((c) => (
          <Option key={c.key} selected={conditions.includes(c.key)} onClick={() => setConditions(toggle(conditions, c.key))} icon={c.emoji} title={c.label} multi />
        ))}
      </div>

      <div className="card" style={{ marginTop: 14 }}>
        <label className="field-label"><Icon name="medical" size={16} /> Add any other condition (optional)</label>
        <input className="input" placeholder="Type your condition…" value={custom} onChange={(e) => setCustom(e.target.value)} />
      </div>

      {activeTips.length > 0 && (
        <div style={{ marginTop: 18 }}>
          <div className="section-title" style={{ marginBottom: 10 }}>How we'll adjust your recommendations</div>
          <div className="gap-10">
            {activeTips.map((c) => (
              <div key={c} className="card soft">
                <div className="row" style={{ marginBottom: 6 }}>
                  <Icon name="leaf" size={16} style={{ color: 'var(--green-600)' }} />
                  <span className="h3" style={{ fontSize: 14 }}>{MEDICAL_TIPS[c].title}</span>
                </div>
                <p className="sub">{MEDICAL_TIPS[c].tip}</p>
              </div>
            ))}
          </div>
        </div>
      )}

      <div style={{ margin: '16px 0' }}><Disclaimer>{DISCLAIMER}</Disclaimer></div>

      <button className="btn btn-primary" onClick={() => { void save() }} disabled={saved}>
        {saved ? <><Icon name="check" size={18} /> Saved!</> : <>Save & Continue <Icon name="next" size={18} /></>}
      </button>
      </div>
    </Layout>
  )
}
