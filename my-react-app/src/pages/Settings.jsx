import { useNavigate } from 'react-router-dom'
import Layout from '../components/Layout'
import { Disclaimer } from '../components/ui'
import Icon from '../components/Icon'
import { useStore } from '../lib/store'

export default function Settings() {
  const nav = useNavigate()
  const store = useStore()
  const s = store.state.settings
  const isCloudAccount = store.state.mode === 'cloud'

  const cycle = (key, options) => {
    const i = options.indexOf(s[key])
    store.updateSettings({ [key]: options[(i + 1) % options.length] })
  }

  return (
    <Layout>
      <div style={{ marginBottom: 18 }}>
        <div className="between">
          <h1 className="h1">Settings</h1>
          <span style={{ fontSize: 32 }}>💚</span>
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
        <Row icon="heart" title="Support SimpleVit" desc="Donations, reports, and sponsor enquiries" onClick={() => nav('/support')} />
      </div>

      <div className="card soft center" style={{ margin: '18px 0 14px' }}>
        <div className="icon-circle" style={{ margin: '0 auto 8px' }}><Icon name="shieldCheck" size={20} /></div>
        <div className="h3">Your health, your data</div>
        <p className="sub" style={{ marginTop: 4 }}>We're committed to keeping your data private and secure.</p>
      </div>

      <Disclaimer>SimpleVit provides general nutrition guidance only and is not a substitute for professional medical advice, diagnosis, or treatment.</Disclaimer>

      <button className="btn btn-outline" style={{ marginTop: 18 }} onClick={() => { void store.logout().then(() => nav('/')) }}>
        <Icon name="logout" size={18} /> Log out
      </button>
      <button className="note center" style={{ width: '100%', marginTop: 14, color: 'var(--muted)' }}
        onClick={() => { if (confirm('Reset all local data?')) { store.reset(); nav('/') } }}>
        {isCloudAccount ? 'Reset local device data' : 'Reset all data'}
      </button>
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
