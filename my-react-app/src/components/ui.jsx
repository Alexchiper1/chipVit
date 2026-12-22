import Icon from './Icon'

/* Brand wordmark */
export function Logo({ size = 26 }) {
  return (
    <span className="logo" style={{ fontSize: size }} aria-label="ChipVit">
      <img className="brand-mark" src="/favicon.svg" alt="" width="64" height="64" />
      <span className="brand-name" aria-hidden="true"><span className="s1">Chip</span><span className="s2">Vit</span></span>
    </span>
  )
}

/* Progress bar with automatic colour by percent */
export function Bar({ value, tone, thin }) {
  const v = Math.max(0, Math.min(100, value))
  const cls = tone || (v >= 85 ? 'good' : v >= 50 ? 'mid' : 'low')
  return (
    <div className={`bar ${thin ? 'thin' : ''}`}>
      <span className={cls} style={{ width: `${v}%` }} />
    </div>
  )
}

/* Circular score ring with smiley */
export function ScoreRing({ score = 0, size = 84, label }) {
  const r = size / 2 - 7
  const c = 2 * Math.PI * r
  const dash = (score / 100) * c
  const face = score >= 80 ? '😊' : score >= 60 ? '🙂' : '😐'
  return (
    <div style={{ textAlign: 'center' }}>
      <div style={{ position: 'relative', width: size, height: size, margin: '0 auto' }}>
        <svg width={size} height={size}>
          <circle cx={size / 2} cy={size / 2} r={r} fill="none" stroke="var(--green-100)" strokeWidth="7" />
          <circle
            cx={size / 2} cy={size / 2} r={r} fill="none" stroke="url(#scoreGrad)"
            strokeWidth="7" strokeLinecap="round" strokeDasharray={`${dash} ${c}`}
            transform={`rotate(-90 ${size / 2} ${size / 2})`}
          />
          <defs>
            <linearGradient id="scoreGrad" x1="0" y1="0" x2="1" y2="1">
              <stop offset="0%" stopColor="#a88dee" />
              <stop offset="100%" stopColor="#694bd2" />
            </linearGradient>
          </defs>
        </svg>
        <div style={{ position: 'absolute', inset: 0, display: 'grid', placeItems: 'center', fontSize: 22 }}>{face}</div>
      </div>
      {label && <div className="note" style={{ marginTop: 4, color: 'var(--green-700)', fontWeight: 700 }}>{label}</div>}
    </div>
  )
}

/* Selectable option button (single or multi select) */
export function Option({ selected, onClick, children, title, desc, icon, multi }) {
  return (
    <button type="button" className={`opt ${multi ? 'multi' : ''} ${selected ? 'selected' : ''}`} onClick={onClick}>
      {icon && <span className="opt-icon" style={{ fontSize: 22 }}>{icon}</span>}
      <span className="stack" style={{ flex: 1 }}>
        {title ? <span className="opt-title">{title}</span> : children}
        {desc && <span className="opt-desc">{desc}</span>}
      </span>
      {multi && (
        selected ? (
          <span className="check">
            <Icon name="check" size={12} strokeWidth={3} />
          </span>
        ) : (
          <span className="check check-empty" />
        )
      )}
    </button>
  )
}

export function Empty({ emoji = '🌱', title, text }) {
  return (
    <div className="empty">
      <div className="emoji">{emoji}</div>
      <div className="h3" style={{ marginBottom: 4 }}>{title}</div>
      <div className="sub">{text}</div>
    </div>
  )
}

export function Disclaimer({ children }) {
  return (
    <div className="disclaimer">
      <Icon name="medical" size={18} style={{ flexShrink: 0, color: 'var(--green-600)' }} />
      <span>{children}</span>
    </div>
  )
}

/* Section heading with optional action link */
export function SectionHead({ title, action, onAction }) {
  return (
    <div className="between" style={{ marginBottom: 12 }}>
      <div className="section-title">{title}</div>
      {action && (
        <button className="row" style={{ color: 'var(--green-600)', fontWeight: 700, fontSize: 14 }} onClick={onAction}>
          {action} <Icon name="next" size={16} />
        </button>
      )}
    </div>
  )
}

/* Leaf decorations bottom corners */
export function LeafDeco() {
  const leaf = (
    <svg viewBox="0 0 120 120" fill="none">
      <path d="M110 120C110 60 65 20 10 20c0 60 45 100 100 100Z" fill="var(--green-100)" />
      <path d="M40 90c18-18 35-30 55-38" stroke="var(--green-300)" strokeWidth="3" strokeLinecap="round" />
    </svg>
  )
  return (
    <>
      <div className="leaf-deco" style={{ left: 0, transform: 'scaleX(-1)' }}>{leaf}</div>
      <div className="leaf-deco" style={{ right: 0 }}>{leaf}</div>
    </>
  )
}
