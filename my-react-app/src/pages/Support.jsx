import { useNavigate } from 'react-router-dom'
import Layout, { TopBar } from '../components/Layout'
import Icon from '../components/Icon'
import { Disclaimer, Logo } from '../components/ui'
import { useStore } from '../lib/store'

const SUPPORT_EMAIL = import.meta.env.VITE_SUPPORT_EMAIL || 'hello@simplevit.app'

const DONATIONS = [
  {
    amount: 'EUR 2',
    label: 'Small boost',
    envUrl: import.meta.env.VITE_DONATION_2_URL,
  },
  {
    amount: 'EUR 5',
    label: 'Keep it growing',
    envUrl: import.meta.env.VITE_DONATION_5_URL,
  },
  {
    amount: 'EUR 10',
    label: 'Founding supporter',
    envUrl: import.meta.env.VITE_DONATION_10_URL,
  },
]

const reportUrl = import.meta.env.VITE_DIETICIAN_REPORT_URL
const sponsorUrl = import.meta.env.VITE_SPONSOR_INQUIRY_URL

function openSupportLink(url, subject, body) {
  if (url) {
    window.open(url, '_blank', 'noopener,noreferrer')
    return
  }

  const params = new URLSearchParams({ subject, body })
  window.location.href = `mailto:${SUPPORT_EMAIL}?${params.toString()}`
}

function goToPayment(url, fallbackSubject, fallbackBody) {
  if (url) {
    window.location.href = url
    return
  }
  openSupportLink(url, fallbackSubject, fallbackBody)
}

export default function Support() {
  const nav = useNavigate()
  const { state } = useStore()
  const userEmail = state.user?.email || ''
  const firstName = state.profile?.name || state.user?.name || 'there'

  const reportBody = [
    `Hi SimpleVit,`,
    ``,
    `I would like to request a polished dietician-ready nutrition report.`,
    `Account email: ${userEmail}`,
    ``,
    `Please send me the next steps.`,
  ].join('\n')

  const sponsorBody = [
    `Hi SimpleVit,`,
    ``,
    `I am interested in sponsoring SimpleVit.`,
    `Company name:`,
    `Website:`,
    `Contact email:`,
    ``,
    `Please send me sponsor options.`,
  ].join('\n')

  return (
    <Layout>
      <TopBar onBack={() => nav('/settings')} />

      <div className="center" style={{ marginBottom: 20 }}>
        <Logo size={28} />
        <h1 className="h1" style={{ marginTop: 14 }}>Support SimpleVit</h1>
        <p className="sub" style={{ marginTop: 8 }}>
          Everything in the app stays free. Support helps keep nutrition tracking, barcode scanning, and recommendations open for everyone.
        </p>
      </div>

      <div className="card soft" style={{ marginBottom: 16 }}>
        <div className="row" style={{ alignItems: 'flex-start' }}>
          <div className="icon-circle"><Icon name="heart" size={20} style={{ fill: 'var(--green-500)' }} /></div>
          <div>
            <div className="h2">Thanks, {firstName}</div>
            <p className="sub" style={{ marginTop: 6 }}>
              Donations are optional and never unlock or remove features. They just help cover hosting, food data, and future improvements.
            </p>
          </div>
        </div>
      </div>

      <section style={{ marginBottom: 18 }}>
        <div className="section-title" style={{ marginBottom: 10 }}>Optional donations</div>
        <div className="grid-3">
          {DONATIONS.map((donation) => (
            <button
              key={donation.amount}
              className="card center"
              style={{ minWidth: 0, padding: 14 }}
              onClick={() => openSupportLink(
                donation.envUrl,
                `Support SimpleVit ${donation.amount}`,
                `Hi SimpleVit,\n\nI would like to support SimpleVit with ${donation.amount}.\nAccount email: ${userEmail}\n\nPlease send me the payment link.`,
              )}
            >
              <div className="h2" style={{ color: 'var(--green-800)', fontSize: 20 }}>{donation.amount}</div>
              <div className="note" style={{ marginTop: 5 }}>{donation.label}</div>
            </button>
          ))}
        </div>
      </section>

      <section className="gap-10">
        <div className="card">
          <div className="row" style={{ alignItems: 'flex-start', marginBottom: 12 }}>
            <div className="icon-circle"><Icon name="book" size={20} /></div>
            <div style={{ minWidth: 0 }}>
              <div className="h2">Dietician-ready report</div>
              <p className="sub" style={{ marginTop: 6 }}>
                Pay once for a polished PDF-style summary of meals, nutrients, gaps, restrictions, and trends that a user can share with a dietician or coach.
              </p>
            </div>
          </div>
          <div className="row" style={{ flexWrap: 'wrap', marginBottom: 14 }}>
            <span className="chip">EUR 14.99 paid add-on</span>
            <span className="chip gray">No app features locked</span>
          </div>
          <button
            className="btn btn-primary"
            onClick={() => goToPayment(reportUrl, 'SimpleVit dietician report request', reportBody)}
          >
            Pay EUR 14.99 <Icon name="next" size={18} />
          </button>
          <button
            className="btn btn-outline"
            style={{ marginTop: 10 }}
            onClick={() => nav('/report')}
          >
            Open paid report <Icon name="book" size={18} />
          </button>
          <p className="note center" style={{ marginTop: 10 }}>
            The report download unlocks after Stripe sends the user back after payment.
          </p>
        </div>

        <div className="card">
          <div className="row" style={{ alignItems: 'flex-start', marginBottom: 12 }}>
            <div className="icon-circle"><Icon name="sparkle" size={20} /></div>
            <div style={{ minWidth: 0 }}>
              <div className="h2">Sponsor SimpleVit</div>
              <p className="sub" style={{ marginTop: 6 }}>
                Founding sponsor space is available. Keep this for brands that make sense for a nutrition and wellness app.
              </p>
            </div>
          </div>
          <div className="card flat" style={{ background: 'var(--green-50)', marginBottom: 14 }}>
            <div className="h3">Founding sponsor available</div>
            <p className="note" style={{ marginTop: 6 }}>
              SimpleVit does not currently show sponsored food recommendations. Sponsors should be clearly labelled and never override allergy, religion, or medical preferences.
            </p>
          </div>
          <button
            className="btn btn-outline"
            onClick={() => openSupportLink(sponsorUrl, 'SimpleVit sponsor enquiry', sponsorBody)}
          >
            Sponsor enquiry <Icon name="next" size={18} />
          </button>
        </div>
      </section>

      <div style={{ marginTop: 16 }}>
        <Disclaimer>
          Paid reports and sponsor placements must stay separate from medical advice. SimpleVit provides general nutrition guidance only.
        </Disclaimer>
      </div>
    </Layout>
  )
}
