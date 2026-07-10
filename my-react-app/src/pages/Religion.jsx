import { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import Layout, { TopBar } from '../components/Layout'
import { Logo, Option } from '../components/ui'
import Icon from '../components/Icon'
import { useStore } from '../lib/store'
import { DIETS, toggle } from '../data/options'

const RELIGIOUS_KEYS = ['halal', 'kosher', 'no_beef', 'custom_religion']
const RELIGIOUS_OPTIONS = DIETS.filter((diet) => RELIGIOUS_KEYS.includes(diet.key))
const CUSTOM_RELIGION = { key: 'custom_religion', label: 'Other / Custom', emoji: '✍️' }

export default function Religion() {
  const nav = useNavigate()
  const store = useStore()
  const profileDiets = store.state.profile?.diets || []
  const [choices, setChoices] = useState(profileDiets.filter((key) => RELIGIOUS_KEYS.includes(key)))
  const [custom, setCustom] = useState(store.state.profile?.custom_religion || '')
  const [saving, setSaving] = useState(false)

  async function save() {
    setSaving(true)
    const dietaryChoices = profileDiets.filter((key) => !RELIGIOUS_KEYS.includes(key))
    await store.saveProfile({
      diets: [...dietaryChoices, ...choices],
      custom_religion: choices.includes('custom_religion') ? custom.trim() : '',
    })
    nav('/profile')
  }

  return (
    <Layout>
      <div className="editor-page">
        <TopBar center={<Logo size={24} />} onBack={() => nav('/profile')} />
        <div className="center editor-title">
          <h1 className="h1">Religion & Culture</h1>
          <p className="sub">Choose only the food rules you want SimpleVit to follow. We never make assumptions.</p>
        </div>
        <div className="editor-option-grid">
          {[...RELIGIOUS_OPTIONS, CUSTOM_RELIGION].map((option) => (
            <Option key={option.key} selected={choices.includes(option.key)} onClick={() => setChoices(toggle(choices, option.key))} icon={option.emoji} title={option.label} multi />
          ))}
        </div>
        {choices.includes('custom_religion') && (
          <div className="card fade-in custom-exclusion-card">
            <label className="field-label"><Icon name="shield" size={16} /> Other religious or cultural food rules</label>
            <input className="input" placeholder="For example: no chicken or no alcohol" value={custom} onChange={(event) => setCustom(event.target.value)} />
            <p className="note">Use commas between items. Matching meals will not be recommended.</p>
          </div>
        )}
        <div className="disclaimer editor-note">
          <Icon name="shield" size={18} style={{ flexShrink: 0, color: 'var(--green-600)' }} />
          These preferences are private and are used only to personalise food guidance.
        </div>
        <button className="btn btn-primary editor-save" onClick={() => { void save() }} disabled={saving}>
          {saving ? <span className="spinner" /> : <><Icon name="check" size={18} /> Save preferences</>}
        </button>
      </div>
    </Layout>
  )
}
