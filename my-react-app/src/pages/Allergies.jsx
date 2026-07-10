import { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import Layout, { TopBar } from '../components/Layout'
import { Logo, Option } from '../components/ui'
import Icon from '../components/Icon'
import { useStore } from '../lib/store'
import { ALLERGIES, toggle } from '../data/options'

export default function Allergies() {
  const nav = useNavigate()
  const store = useStore()
  const profile = store.state.profile || {}
  const [allergies, setAllergies] = useState(profile.allergies || [])
  const [custom, setCustom] = useState(profile.custom_allergies || '')
  const [saving, setSaving] = useState(false)

  async function save() {
    setSaving(true)
    await store.saveProfile({ allergies, custom_allergies: allergies.includes('custom') ? custom.trim() : '' })
    nav('/profile')
  }

  return (
    <Layout>
      <div className="editor-page">
        <TopBar center={<Logo size={24} />} onBack={() => nav('/profile')} />
        <div className="center editor-title">
          <h1 className="h1">Allergies & Intolerances</h1>
          <p className="sub">Select every food or ingredient you need to avoid.</p>
        </div>
        <div className="editor-option-grid">
          {ALLERGIES.map((allergy) => (
            <Option key={allergy.key} selected={allergies.includes(allergy.key)} onClick={() => setAllergies(toggle(allergies, allergy.key))} icon={allergy.emoji} title={allergy.label} multi />
          ))}
        </div>
        {allergies.includes('custom') && (
          <div className="card fade-in custom-exclusion-card">
            <label className="field-label"><Icon name="medical" size={16} /> Other foods or ingredients</label>
            <input className="input" placeholder="For example: lettuce, sesame, strawberries" value={custom} onChange={(event) => setCustom(event.target.value)} />
            <p className="note">Use commas between items. Meals containing a match will not be recommended.</p>
          </div>
        )}
        <div className="disclaimer editor-note">
          <Icon name="shield" size={18} style={{ flexShrink: 0, color: 'var(--green-600)' }} />
          We use these choices to block recommendations containing foods that may not be suitable for you.
        </div>
        <button className="btn btn-primary editor-save" onClick={() => { void save() }} disabled={saving}>
          {saving ? <span className="spinner" /> : <><Icon name="check" size={18} /> Save allergies</>}
        </button>
      </div>
    </Layout>
  )
}
