import { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import Layout, { TopBar } from '../components/Layout'
import { Logo, Option } from '../components/ui'
import Icon from '../components/Icon'
import { useStore } from '../lib/store'
import { DIETS, toggle } from '../data/options'

const RELIGIOUS_KEYS = ['halal', 'kosher', 'no_beef', 'custom_religion']
const DIET_OPTIONS = DIETS.filter((diet) => !RELIGIOUS_KEYS.includes(diet.key))

export default function Dietary() {
  const nav = useNavigate()
  const store = useStore()
  const profile = store.state.profile || {}
  const [diets, setDiets] = useState((profile.diets || []).filter((key) => !RELIGIOUS_KEYS.includes(key)))
  const [custom, setCustom] = useState(profile.custom_diet || '')
  const [saving, setSaving] = useState(false)

  async function save() {
    setSaving(true)
    const religiousChoices = (profile.diets || []).filter((key) => RELIGIOUS_KEYS.includes(key))
    await store.saveProfile({ diets: [...religiousChoices, ...diets], custom_diet: diets.includes('custom') ? custom.trim() : '' })
    nav('/profile')
  }

  return (
    <Layout>
      <div className="editor-page">
        <TopBar center={<Logo size={24} />} onBack={() => nav('/profile')} />
        <div className="center editor-title">
          <h1 className="h1">Dietary Preferences</h1>
          <p className="sub">Choose the eating pattern that best matches you.</p>
        </div>

        <div className="editor-option-grid">
          {DIET_OPTIONS.map((diet) => (
            <Option key={diet.key} selected={diets.includes(diet.key)} onClick={() => setDiets(toggle(diets, diet.key))} icon={diet.emoji} title={diet.label} multi />
          ))}
        </div>

        {diets.includes('custom') && (
          <div className="card fade-in" style={{ marginTop: 14 }}>
            <label className="field-label"><Icon name="gear" size={16} /> Foods you do not eat</label>
            <input className="input" placeholder="For example: chicken, pork, lettuce" value={custom} onChange={(event) => setCustom(event.target.value)} />
            <p className="note">Use commas between items. Matching meals will not be recommended.</p>
          </div>
        )}

        <div className="disclaimer editor-note">
          <Icon name="shield" size={18} style={{ flexShrink: 0, color: 'var(--green-600)' }} />
          Your dietary preferences help us tailor meal ideas to the way you eat.
        </div>
        <button className="btn btn-primary editor-save" onClick={() => { void save() }} disabled={saving}>
          {saving ? <span className="spinner" /> : <><Icon name="check" size={18} /> Save diet</>}
        </button>
      </div>
    </Layout>
  )
}
