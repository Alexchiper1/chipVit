import { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import Layout, { TopBar } from '../components/Layout'
import { Logo, Option } from '../components/ui'
import Icon from '../components/Icon'
import { useStore } from '../lib/store'
import { GENDERS } from '../data/options'

export default function EditProfile() {
  const nav = useNavigate()
  const store = useStore()
  const profile = store.state.profile || {}
  const [form, setForm] = useState({
    name: profile.name || '',
    age: profile.age || '',
    gender: profile.gender || '',
    height: profile.height || '',
    weight: profile.weight || '',
  })
  const [saving, setSaving] = useState(false)

  const update = (patch) => setForm((current) => ({ ...current, ...patch }))
  const canSave = form.name.trim() && Number.isInteger(+form.age) && +form.age >= 18 && +form.age <= 120 && form.gender && Number(form.height) > 0 && Number(form.weight) > 0

  async function save() {
    setSaving(true)
    await store.saveProfile({
      ...form,
      name: form.name.trim(),
      age: Number(form.age),
      height: Number(form.height),
      weight: Number(form.weight),
    })
    nav('/profile')
  }

  return (
    <Layout>
      <div className="editor-page">
        <TopBar center={<Logo size={24} />} onBack={() => nav('/profile')} />
        <header className="editor-heading">
          <div className="icon-circle"><Icon name="user" size={20} /></div>
          <div>
            <h1 className="h1">Edit Personal Details</h1>
            <p className="sub">Keep your profile and nutrition targets accurate.</p>
          </div>
        </header>

        <div className="editor-field-grid">
          <label className="card editor-field">
            <span className="field-label"><Icon name="user" size={16} /> Full name</span>
            <input className="input" value={form.name} onChange={(event) => update({ name: event.target.value })} />
          </label>
          <label className="card editor-field">
            <span className="field-label"><Icon name="calendar" size={16} /> Age</span>
            <input className="input" type="number" min="18" max="120" inputMode="numeric" value={form.age} onChange={(event) => update({ age: event.target.value })} />
          </label>
        </div>

        <section className="card editor-section">
          <div className="field-label"><Icon name="user" size={16} /> Gender</div>
          <div className="editor-gender-grid">
            {GENDERS.map((gender) => (
              <Option key={gender.key} selected={form.gender === gender.key} onClick={() => update({ gender: gender.key })} icon={<Icon name={gender.icon} size={18} />}>
                {gender.label}
              </Option>
            ))}
          </div>
        </section>

        <div className="editor-field-grid">
          <label className="card editor-field">
            <span className="field-label"><Icon name="ruler" size={16} /> Height</span>
            <span className="editor-input-unit">
              <input className="input" type="number" min="1" inputMode="decimal" value={form.height} onChange={(event) => update({ height: event.target.value })} />
              <span className="chip gray">cm</span>
            </span>
          </label>
          <label className="card editor-field">
            <span className="field-label"><Icon name="target" size={16} /> Weight</span>
            <span className="editor-input-unit">
              <input className="input" type="number" min="1" step="0.1" inputMode="decimal" value={form.weight} onChange={(event) => update({ weight: event.target.value })} />
              <span className="chip gray">kg</span>
            </span>
          </label>
        </div>

        <button className="btn btn-primary editor-save" onClick={() => { void save() }} disabled={!canSave || saving}>
          {saving ? <span className="spinner" /> : <><Icon name="check" size={18} /> Save changes</>}
        </button>
      </div>
    </Layout>
  )
}
