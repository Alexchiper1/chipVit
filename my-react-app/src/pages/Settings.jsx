import { eraseDiary, exportDiary } from '../utils/diary'
import { useNavigate } from 'react-router-dom'
import Layout from '../components/Layout'
import { Disclaimer } from '../components/ui'
import Icon from '../components/Icon'
import { useStore } from '../lib/store'

export default function Settings() {
  const nav = useNavigate()
  const store = useStore()
  const s = store.state.settings
  function download() {
    try {
      const file = new Blob([exportDiary(localStorage, store.state)], { type: 'application/json' })
      const link = document.createElement('a')
      link.href = URL.createObjectURL(file)
      link.download = 'ChipVit-diary.json'
      link.click()
      setTimeout(() => URL.revokeObjectURL(link.href), 5000)
    } catch { alert('Export failed. Check browser storage permissions.') }
  }

  function erase() {
    if (!confirm('Withdraw consent and permanently delete this browser diary, settings and cached products? Earlier accounts and downloaded copies are unaffected.')) return
    try {
      eraseDiary(localStorage)
      window.location.replace('/')
    } catch { alert('Deletion failed. Clear site data in your browser.') }
  }

  const cycle = (key, options) => {
    const i = options.indexOf(s[key])
    store.updateSettings({ [key]: options[(i + 1) % options.length] })
  }

  return (
    <Layout>
      <div style={{ marginBottom: 18 }}>
        <div className="between">
          <h1 className="h1">Settings</h1>
        </div>
        <p className="sub" style={{ marginTop: 6 }}>Notifications, theme, units, privacy</p>
      </div>

      <div className="gap-10">
        <Row icon="user" title="Account" desc="Manage your profile and preferences" onClick={() => nav('/profile')} />

        <div className="card row">
          <div className="icon-circle sm"><Icon name="bell" size={17} /></div>
          <div style={{ flex: 1 }}>
            <div className="h3" style={{ fontSize: 14.5 }}>Notifications</div>
            <div className="note">Manage alerts and updates</div>
          </div>
          <button className={`toggle ${s.notifications ? 'on' : ''}`} onClick={() => store.updateSettings({ notifications: !s.notifications })}>
            <span className="knob" />
          </button>
        </div>

        <Row icon="clock" title="Reminder Frequency" desc="How often you want reminders"
          value={s.reminderFrequency} onClick={() => cycle('reminderFrequency', ['Daily', 'Twice daily', 'Hourly', 'Off'])} />
        <Row icon="moon" title="Theme" desc="Switch between light and dark mode"
          value={s.theme || 'Light'} onClick={() => cycle('theme', ['Light', 'Dark'])} />
        <Row icon="ruler" title="Units" desc="Choose your preferred units"
          value={s.units} onClick={() => cycle('units', ['Metric', 'Imperial'])} />
        <Row icon="leaf" title="Allergies & Restrictions" desc="Manage allergens and dietary preferences" onClick={() => nav('/dietary')} />
        <Row icon="wind" title="Nicotine Tracker" desc="Cigarettes, vape puffs, snus, and nutrition support" onClick={() => nav('/nicotine')} />
        <Row icon="heart" title="Support ChipVit" desc="Make an optional donation" onClick={() => nav('/support')} />
      </div>

      <section className="card gap-10" style={{ marginTop: 16 }}>
        <h2 className="h2">Your browser diary</h2>
        <p>Anyone using this browser profile can open this diary. Deletion affects this device only.</p>
        <p>Exports contain sensitive information. Keep your file private.</p>
        <button className="btn btn-outline" onClick={() => nav('/privacy')}>Privacy and terms</button>
        <button className="btn btn-primary" onClick={download}>Export diary as JSON</button>
        <button className="btn btn-outline" onClick={erase}>Withdraw consent and delete diary</button>
        <button className="btn btn-outline" onClick={() => nav('/')}>Home</button>
      </section>
      <Disclaimer>ChipVit provides estimates for general use. Check labels for allergens and consult a professional for medical advice.</Disclaimer>
    </Layout>
  )
}

function Row({ icon, title, desc, value, onClick }) {
  return (
    <button className="card row" style={{ width: '100%', textAlign: 'left' }} onClick={onClick}>
      <div className="icon-circle sm"><Icon name={icon} size={17} /></div>
      <div style={{ flex: 1 }}>
        <div className="h3" style={{ fontSize: 14.5 }}>{title}</div>
        <div className="note">{desc}</div>
      </div>
      {value && <span className="text-green" style={{ fontSize: 14 }}>{value}</span>}
      <Icon name="chevron" size={16} style={{ color: 'var(--muted)' }} />
    </button>
  )
}
