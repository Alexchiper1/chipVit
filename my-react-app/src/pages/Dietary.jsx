import { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import Layout, { TopBar } from '../components/Layout'
import { Logo, Option } from '../components/ui'
import Icon from '../components/Icon'
import { useStore } from '../lib/store'
import { DIETS, ALLERGIES, toggle } from '../data/options'

export default function Dietary() {
  const nav = useNavigate()
  const store = useStore()
  const p = store.state.profile || {}
  const [diets, setDiets] = useState(p.diets || [])
  const [allergies, setAllergies] = useState(p.allergies || [])
  const [custom, setCustom] = useState(p.custom_diet || '')
  const [saved, setSaved] = useState(false)

  async function save() {
    await store.saveProfile({ diets, allergies, custom_diet: custom })
    setSaved(true)
    setTimeout(() => nav('/profile'), 700)
  }

  return (
    <Layout>
      <TopBar center={<Logo size={24} />} onBack={() => nav('/profile')} />
      <div className="center" style={{ marginBottom: 16 }}>
        <h1 className="h1">Dietary & Religion</h1>
        <p className="sub" style={{ marginTop: 6 }}>Choose the exact rules you'd like us to follow. We never assume based on your background. 🌱</p>
      </div>

      <p className="section-title" style={{ marginBottom: 10 }}>Dietary & Religious Preferences</p>
      <div className="grid-2 gap-10" style={{ display: 'grid' }}>
        {DIETS.map((d) => (
          <Option key={d.key} selected={diets.includes(d.key)} onClick={() => setDiets(toggle(diets, d.key))} icon={d.emoji} title={d.label} multi />
        ))}
      </div>

      {diets.includes('custom') && (
        <div className="card fade-in" style={{ marginTop: 12 }}>
          <label className="field-label"><Icon name="gear" size={16} /> Your custom restriction</label>
          <input className="input" placeholder="e.g. no pork, no shellfish on Fridays…" value={custom} onChange={(e) => setCustom(e.target.value)} />
        </div>
      )}

      <p className="section-title" style={{ margin: '20px 0 10px' }}>Allergies & Intolerances <span className="note" style={{ fontWeight: 500 }}>(select all that apply)</span></p>
      <div className="grid-3">
        {ALLERGIES.map((a) => (
          <Option key={a.key} selected={allergies.includes(a.key)} onClick={() => setAllergies(toggle(allergies, a.key))} icon={a.emoji} title={a.label} multi />
        ))}
      </div>

      <div className="disclaimer" style={{ margin: '16px 0' }}>
        <Icon name="shield" size={18} style={{ flexShrink: 0, color: 'var(--green-600)' }} />
        Your preferences help us tailor meal ideas and make sure they never include foods you can't eat.
      </div>

      <button className="btn btn-primary" onClick={() => { void save() }} disabled={saved}>
        {saved ? <><Icon name="check" size={18} /> Saved!</> : <>Save & Continue <Icon name="next" size={18} /></>}
      </button>
    </Layout>
  )
}
