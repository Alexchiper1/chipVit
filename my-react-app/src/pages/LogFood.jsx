import { useEffect, useEffectEvent, useRef, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import Layout, { TopBar } from '../components/Layout'
import { Logo, Empty } from '../components/ui'
import Icon from '../components/Icon'
import { useStore } from '../lib/store'
import { sumNutrients, checkFood, recommend } from '../lib/ai'
import { analyzeBarcode, createManualBarcodeProduct, parseAndAnalyzeMeal } from '../services/nutritionService'
import { availableNutrients, scaleNutrients } from '../utils/nutrientMapper'
import { describePortion, gramsFromPortion, portionUnitOptions, unitLabel } from '../utils/portionUnits'

const EXAMPLES = ['200g salmon with rice and broccoli', '1 steak, 2 eggs, and orange juice', 'turkey sandwich']

export default function LogFood() {
  const nav = useNavigate()
  const store = useStore()
  const profile = store.state.profile || {}
  const [text, setText] = useState('')
  const [loading, setLoading] = useState(false)
  const [items, setItems] = useState(null)
  const [added, setAdded] = useState(false)
  const [nextMeal, setNextMeal] = useState(null)
  const [scannerOpen, setScannerOpen] = useState(false)
  const [lookupError, setLookupError] = useState('')
  const [manualBarcode, setManualBarcode] = useState('')
  const [manualProductOpen, setManualProductOpen] = useState(false)
  const [quickAmount, setQuickAmount] = useState(1)
  const [quickUnit, setQuickUnit] = useState('serving')
  const [recipeText, setRecipeText] = useState('')
  const [recipeLoading, setRecipeLoading] = useState(false)

  async function analyze() {
    if (!text.trim()) return
    setLoading(true)
    setLookupError('')
    setItems(null)
    setAdded(false)
    setNextMeal(null)
    try {
      const detected = await parseAndAnalyzeMeal(text)
      const shouldApplyQuickPortion = detected.length === 1 && !textHasExplicitAmount(text)
      setItems(shouldApplyQuickPortion
        ? detected.map((item) => buildPortionUpdate(item, { amount: quickAmount, unit: quickUnit }))
        : detected)
    } catch (error) {
      setLookupError(error.message || 'Food lookup failed. Please try again.')
    } finally {
      setLoading(false)
    }
  }

  async function lookupBarcode(barcode) {
    setScannerOpen(false)
    setLoading(true)
    setLookupError('')
    setManualBarcode(String(barcode || '').replace(/\D/g, ''))
    setManualProductOpen(false)
    setItems(null)
    setAdded(false)
    setNextMeal(null)
    try {
      const product = await analyzeBarcode(barcode)
      setText(product.name)
      setItems([product])
    } catch (error) {
      setLookupError(error.message || 'Could not look up that barcode.')
      setManualProductOpen(true)
    } finally {
      setLoading(false)
    }
  }

  function saveManualProduct(form) {
    const product = createManualBarcodeProduct(manualBarcode, form)
    setText(product.name)
    setItems([product])
    setLookupError('')
    setManualProductOpen(false)
    setAdded(false)
  }

  function addToday() {
    if (!items?.length) return
    const currentDay = store.getDay()
    store.addLogs(items)
    const updatedTotals = sumNutrients([...currentDay.logs, ...items])
    const updatedDay = { ...currentDay, logs: [...currentDay.logs, ...items] }
    setNextMeal(recommend(updatedTotals, profile, 1, updatedDay, { days: { ...store.state.days, [store.today]: updatedDay } })[0])
    setAdded(true)
  }

  function updateItemPortion(itemId, patch) {
    setItems((current) => current.map((item) => item.id === itemId
      ? buildPortionUpdate(item, patch)
      : item,
    ))
  }

  function selectAlternative(itemId, alternative) {
    setItems((current) => current.map((item) => {
      if (item.id !== itemId) return item
      const next = {
        ...item,
        foodId: alternative.foodId,
        fdcId: alternative.fdcId,
        name: alternative.name,
        emoji: alternative.emoji,
        tags: alternative.tags || [],
        nutrientsPer100g: alternative.nutrientsPer100g,
        source: alternative.source,
        confidenceLabel: alternative.confidenceLabel,
        sourceLabel: sourceLabelForAlternative(alternative),
      }
      return buildPortionUpdate(next, { amount: item.measureAmount, unit: item.measureUnit })
    }))
    setAdded(false)
  }

  async function addRecipeIngredient(event) {
    event.preventDefault()
    if (!recipeText.trim()) return
    setRecipeLoading(true)
    try {
      const detected = await parseAndAnalyzeMeal(recipeText)
      setItems((current) => [...(current || []), ...detected])
      setRecipeText('')
      setAdded(false)
    } finally {
      setRecipeLoading(false)
    }
  }

  function removeRecipeIngredient(itemId) {
    setItems((current) => current.filter((item) => item.id !== itemId))
    setAdded(false)
  }

  const totals = items ? sumNutrients(items) : null
  const showRecipeBuilder = items?.length > 1 || isRecipeLikeText(text)

  return (
    <Layout>
      <TopBar center={<Logo size={24} />} onBack={() => nav('/dashboard')} />
      <div className="center" style={{ marginBottom: 18 }}>
        <h1 className="h1">Log Food</h1>
        <p className="sub" style={{ marginTop: 6 }}>Find your food, check its source, and confirm the amount eaten.</p>
      </div>

      <div className="card" style={{ marginBottom: 18 }}>
        <div className="log-entry-grid">
          <div className="log-food-side">
            <label className="field-label" style={{ color: 'var(--green-700)' }}>Food</label>
            <textarea className="textarea log-food-textarea" placeholder="e.g. steak, banana, chicken breast" value={text} onChange={(e) => setText(e.target.value)} />
          </div>
          <div className="log-portion-side">
            <label className="field-label" style={{ color: 'var(--green-700)' }}>Amount</label>
            <PortionControl
              amount={quickAmount}
              unit={quickUnit}
              label="Food amount"
              onAmountChange={setQuickAmount}
              onUnitChange={setQuickUnit}
            />
            <p className="note log-portion-note">Used when you enter one food without a typed amount.</p>
          </div>
        </div>
        <div className="row" style={{ justifyContent: 'flex-end', marginTop: 10 }}>
          <button className="btn btn-outline btn-sm barcode-open-btn" type="button" onClick={() => setScannerOpen(true)}>
            <Icon name="scan" size={18} /> Scan barcode
          </button>
        </div>
        <button className="btn btn-ghost btn-sm" type="button" onClick={() => { setManualBarcode(''); setManualProductOpen(true) }}>Enter product label</button>
        <button className="btn btn-primary" style={{ marginTop: 12 }} onClick={analyze} disabled={!text.trim() || loading}>
          {loading ? <><span className="spinner" /> Analyzing…</> : <><Icon name="sparkle" size={18} /> Analyze Food</>}
        </button>
        {!items && !loading && (
          <div className="row" style={{ flexWrap: 'wrap', gap: 8, marginTop: 12 }}>
            {EXAMPLES.map((ex) => (
              <button key={ex} className="chip gray" onClick={() => setText(ex)}>{ex}</button>
            ))}
          </div>
        )}
      </div>

      {lookupError && (
        <div className="disclaimer barcode-error"><Icon name="info" size={17} /> {lookupError}</div>
      )}

      {manualProductOpen && (
        <ManualProductCard
          barcode={manualBarcode}
          onCancel={() => setManualProductOpen(false)}
          onSave={saveManualProduct}
        />
      )}

      {loading && (
        <div className="card center fade-in"><span className="spinner green" style={{ margin: '0 auto 10px' }} /><div className="sub">Breaking your meal into foods and estimating nutrients…</div></div>
      )}

      {items && items.length === 0 && (
        <Empty emoji="🤔" title="Couldn't recognise that" text="Try common foods like chicken, rice, eggs, oats, spinach, banana, yoghurt…" />
      )}

      {items && items.length > 0 && (
        <div className="fade-in">
          <div className="row" style={{ marginBottom: 4 }}>
            <Icon name="sparkle" size={17} style={{ color: 'var(--green-600)' }} />
            <span className="section-title">Detected foods</span>
          </div>
          <p className="note" style={{ marginBottom: 12 }}>We found {items.length} item{items.length > 1 ? 's' : ''}</p>

          {showRecipeBuilder && (
            <RecipeBuilder
              items={items}
              recipeText={recipeText}
              loading={recipeLoading}
              onTextChange={setRecipeText}
              onAdd={addRecipeIngredient}
              onRemove={removeRecipeIngredient}
            />
          )}

          <div className="gap-14">
            {items.map((it) => (
              <FoodCard
                key={it.id}
                item={it}
                profile={profile}
                onPortionChange={updateItemPortion}
                onSelectAlternative={selectAlternative}
              />
            ))}
          </div>

          {/* Totals */}
          <div className="card soft" style={{ marginTop: 14 }}>
            <p className="note">Totals include supplied values only. Missing nutrient data is excluded, so some totals may be partial.</p>
            <div className="row">
              <div className="icon-circle sm"><Icon name="chart" size={16} /></div>
              <div style={{ flex: 1 }}>
                <div className="h3">Total</div>
                <div className="note">{items.length} item{items.length > 1 ? 's' : ''}</div>
              </div>
            </div>
            <div className="grid-4" style={{ marginTop: 12, textAlign: 'center' }}>
              <Tot v={round(totals.calories)} l="kcal" />
              <Tot v={round(totals.protein)} l="Protein" u="g" />
              <Tot v={round(totals.carbohydrates)} l="Carbs" u="g" />
              <Tot v={round(totals.fibre)} l="Fibre" u="g" />
            </div>
          </div>

          <button className="btn btn-primary" style={{ marginTop: 16 }} onClick={addToday} disabled={added}>
            {added ? <><Icon name="check" size={18} /> Added!</> : <><Icon name="check" size={18} /> Add to Today</>}
          </button>
        </div>
      )}

      {nextMeal && (
        <div className="modal-backdrop">
          <div className="modal-card fade-in">
            <div className="between" style={{ alignItems: 'flex-start', marginBottom: 10 }}>
              <div>
                <div className="note text-green">Food idea based on recorded intake</div>
                <h2 className="h2">Try this next</h2>
              </div>
              <button className="icon-btn" onClick={() => setNextMeal(null)}><Icon name="x" size={18} /></button>
            </div>
            <div className="row" style={{ alignItems: 'flex-start', gap: 14 }}>
              <div style={{ width: 70, height: 70, borderRadius: 18, background: 'var(--green-50)', display: 'grid', placeItems: 'center', fontSize: 38, flexShrink: 0 }}>{nextMeal.emoji}</div>
              <div style={{ flex: 1 }}>
                <div className="h3">{nextMeal.name}</div>
                <div className="note" style={{ marginTop: 3 }}>{nextMeal.portion}</div>
                <div className="row" style={{ flexWrap: 'wrap', gap: 6, marginTop: 8 }}>
                  {nextMeal.nutrientLabels.slice(0, 4).map((n) => <span key={n} className="chip">{n}</span>)}
                </div>
              </div>
            </div>
            <p className="sub" style={{ marginTop: 12 }}>{nextMeal.reason}</p>
            {nextMeal.warnings?.length > 0 && (
              <div className="disclaimer" style={{ marginTop: 12, background: 'var(--amber-soft)', borderColor: 'transparent', color: '#8a5e12' }}>
                <Icon name="info" size={16} style={{ flexShrink: 0 }} /> {nextMeal.warnings[0]}
              </div>
            )}
            <div className="grid-2" style={{ marginTop: 16 }}>
              <button className="btn btn-outline btn-sm" style={{ width: '100%' }} onClick={() => nav('/dashboard')}>Dashboard</button>
              <button className="btn btn-primary btn-sm" style={{ width: '100%' }} onClick={() => nav('/recommendations')}>More ideas</button>
            </div>
          </div>
        </div>
      )}
      {scannerOpen && <BarcodeScanner onDetected={lookupBarcode} onClose={() => setScannerOpen(false)} />}
    </Layout>
  )
}

function buildPortionUpdate(item, patch) {
  const amount = Math.max(0.01, Math.min(10000, Number(patch.amount ?? item.measureAmount ?? item.grams) || 1))
  const unit = patch.unit || item.measureUnit || 'g'
  const grams = Math.max(1, Math.min(10000, gramsFromPortion(amount, unit, item)))
  return {
    ...item,
    grams: Math.round(grams),
    measureAmount: amount,
    measureUnit: unit,
    portion: describePortion(amount, unit, grams),
    nutrients: scaleNutrients(item.nutrientsPer100g, grams),
    availableNutrients: availableNutrients(scaleNutrients(item.nutrientsPer100g, grams)),
  }
}

function textHasExplicitAmount(value) {
  return /\b\d+(?:\.\d+)?\s*(g|gram|grams|kg|ml|l|cup|cups|oz|ounce|ounces|lb|pound|pounds|tbsp|tsp|piece|pieces|slice|slices|serving|servings|bowl|bowls)\b/i.test(value)
}

function isRecipeLikeText(value) {
  return /\b(soup|salad|curry|pasta|sandwich|bowl|stew|wrap|plate)\b/i.test(value)
}

function sourceLabelForAlternative(alternative) {
  if (alternative.source === 'USDA FoodData Central' || alternative.source === 'USDA + fallback') {
    return 'Nutrition data from USDA FoodData Central where available.'
  }
  return 'Nutrition data from local fallback estimates.'
}

function FoodCard({ item, profile, onPortionChange, onSelectAlternative }) {
  const [open, setOpen] = useState(false)
  const check = checkFood(item.tags, profile, [item.name, item.foodId])
  const macros = [
    ['Protein', item.nutrients.protein, 'g', 'var(--green-600)'],
    ['Carbs', item.nutrients.carbohydrates, 'g', 'var(--orange)'],
    ['Fat', item.nutrients.fat, 'g', 'var(--amber)'],
    ['Fibre', item.nutrients.fibre, 'g', 'var(--green-600)'],
  ]
  const micros = topMicros(item)
  return (
    <div className="card">
      <div className="row" style={{ alignItems: 'flex-start' }}>
        <div className="food-result-image">
          {item.imageUrl ? <img src={item.imageUrl} alt="" /> : item.emoji}
        </div>
        <div style={{ flex: 1 }}>
          <div className="between">
            <div>
              <div className="h3">{item.name}</div>
              <div className="note">{item.portion}</div>
            </div>
            <button className="row" onClick={() => setOpen(!open)}>
              <div style={{ textAlign: 'right' }}>
                <div className="h3" style={{ color: 'var(--green-800)' }}>{item.nutrients.calories == null ? 'Data unavailable' : Math.round(item.nutrients.calories)}</div>
                <div className="note">kcal</div>
              </div>
              <Icon name={open ? 'chevronDown' : 'chevron'} size={16} />
            </button>
          </div>
        </div>
      </div>

      <div className="grid-4" style={{ marginTop: 12 }}>
        {macros.map(([l, v, u, c]) => (
          <div key={l} style={{ textAlign: 'center' }}>
            <div style={{ fontWeight: 700, color: 'var(--ink)' }}>{v == null ? 'Data unavailable' : `${round(v)}${u}`}</div>
            <div className="note" style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 4 }}>
              <span style={{ width: 6, height: 6, borderRadius: 999, background: c }} />{l}
            </div>
          </div>
        ))}
      </div>

      <div className="row" style={{ flexWrap: 'wrap', gap: 6, marginTop: 12 }}>
        {item.confidenceLabel && <span className={`chip confidence-chip ${confidenceClass(item.confidenceLabel)}`}>{item.confidenceLabel}</span>}
        {micros.map((m) => <span key={m.key} className="chip">{m.short}</span>)}
      </div>
      {item.alternatives?.length > 0 && (
        <div className="food-alternatives">
          <div className="note">Confirm food</div>
          <div className="row food-alternative-list">
            {item.alternatives.slice(0, 5).map((alternative) => (
              <button
                key={`${item.id}_${alternative.foodId}`}
                className="chip gray food-alternative-chip"
                type="button"
                onClick={() => onSelectAlternative(item.id, alternative)}
              >
                <span>{alternative.emoji}</span> {alternative.name}
              </button>
            ))}
          </div>
        </div>
      )}
      <div className="food-amount-field">
        <div>
          <div>Amount eaten</div>
          <div className="note">{item.portion}</div>
        </div>
        <PortionControl
          amount={item.measureAmount ?? item.grams}
          unit={item.measureUnit || 'g'}
          label={`${item.name} amount`}
          onAmountChange={(amount) => onPortionChange(item.id, { amount })}
          onUnitChange={(unit) => onPortionChange(item.id, { unit })}
        />
      </div>
      <div className="note" style={{ marginTop: 10 }}>{item.sourceLabel || 'Nutrition data from USDA FoodData Central where available.'}</div>

      {!check.ok && (
        <div className="disclaimer" style={{ marginTop: 10, background: 'var(--orange-soft)', borderColor: 'transparent', color: '#9a4a24' }}>
          <Icon name="info" size={16} style={{ flexShrink: 0 }} /> Heads up: {check.conflicts.join(', ')} based on your preferences.
        </div>
      )}

      {open && (
        <div className="fade-in" style={{ marginTop: 12, borderTop: '1px solid var(--line)', paddingTop: 12 }}>
          <div className="grid-2 gap-6">
            {allMicros(item.nutrients).map((m) => (
              <div key={m.key} className="between"><span className="note">{m.label}</span><span style={{ fontWeight: 600, fontSize: 13 }}>{m.value == null ? 'Data unavailable' : `${round(m.value)}${m.unit}`}</span></div>
            ))}
          </div>
        </div>
      )}
    </div>
  )
}

function confidenceClass(label) {
  if (label === 'Exact barcode') return 'exact'
  if (label === 'USDA match') return 'usda'
  if (label === 'User-created product') return 'manual'
  return 'estimate'
}

function RecipeBuilder({ items, recipeText, loading, onTextChange, onAdd, onRemove }) {
  return (
    <div className="card recipe-builder">
      <div className="between recipe-builder-heading">
        <div>
          <div className="h3">Recipe builder</div>
          <p className="note">Fine tune mixed meals like soup, salad, curry, pasta, and sandwiches.</p>
        </div>
        <span className="chip">{items.length} ingredients</span>
      </div>
      <div className="recipe-ingredient-list">
        {items.map((item) => (
          <div key={`recipe_${item.id}`} className="recipe-ingredient-row">
            <span>{item.emoji}</span>
            <span>{item.name}</span>
            <span className="note">{item.portion}</span>
            <button type="button" className="icon-btn recipe-remove" onClick={() => onRemove(item.id)} aria-label={`Remove ${item.name}`}>
              <Icon name="x" size={15} />
            </button>
          </div>
        ))}
      </div>
      <form className="row recipe-add-form" onSubmit={onAdd}>
        <input className="input" placeholder="Add ingredient, e.g. 80g lettuce" value={recipeText} onChange={(event) => onTextChange(event.target.value)} />
        <button className="btn btn-primary btn-sm recipe-add-button" disabled={!recipeText.trim() || loading}>
          {loading ? <span className="spinner" /> : <Icon name="plus" size={16} />} Add
        </button>
      </form>
    </div>
  )
}

function ManualProductCard({ onCancel, onSave }) {
  const [form, setForm] = useState({
    name: '',
    brand: '',
    servingGrams: 100,
    calories: '',
    protein: '',
    carbohydrates: '',
    fat: '',
    saturatedFat: '',
    fibre: '',
    sugar: '',
    sodium: '',
    vitaminC: '',
    iron: '',
    calcium: '',
    potassium: '',
  })
  const [error, setError] = useState('')

  function update(key, value) {
    setForm((current) => ({ ...current, [key]: value }))
  }

  function submit(event) {
    event.preventDefault()
    setError('')
    try {
      onSave(form)
    } catch (err) {
      setError(err.message || 'Could not save this product.')
    }
  }

  return (
    <form className="card manual-product-card fade-in" onSubmit={submit}>
      <div className="between manual-product-heading">
        <div>
          <div className="h2">Create product manually</div>
          <p className="sub">Enter values from the label for the serving below. Leave missing nutrients blank.</p>
        </div>
        <button type="button" className="icon-btn" onClick={onCancel}><Icon name="x" size={18} /></button>
      </div>
      {error && <div className="disclaimer barcode-error"><Icon name="info" size={17} /> {error}</div>}
      <div className="manual-product-grid">
        <Field label="Product name" value={form.name} onChange={(value) => update('name', value)} required />
        <Field label="Brand" value={form.brand} onChange={(value) => update('brand', value)} />
        <Field label="Serving grams" type="number" value={form.servingGrams} onChange={(value) => update('servingGrams', value)} required />
        <Field label="Calories" type="number" value={form.calories} onChange={(value) => update('calories', value)} />
        <Field label="Protein (g)" type="number" value={form.protein} onChange={(value) => update('protein', value)} />
        <Field label="Carbs (g)" type="number" value={form.carbohydrates} onChange={(value) => update('carbohydrates', value)} />
        <Field label="Fat (g)" type="number" value={form.fat} onChange={(value) => update('fat', value)} />
        <Field label="Sat fat (g)" type="number" value={form.saturatedFat} onChange={(value) => update('saturatedFat', value)} />
        <Field label="Fibre (g)" type="number" value={form.fibre} onChange={(value) => update('fibre', value)} />
        <Field label="Sugar (g)" type="number" value={form.sugar} onChange={(value) => update('sugar', value)} />
        <Field label="Sodium (mg)" type="number" value={form.sodium} onChange={(value) => update('sodium', value)} />
        {NUTRIENTS.filter(n => n.group === 'vitamin' || n.group === 'mineral').map(n => (
          <Field key={n.key} label={`${n.label} (${n.unit})`} type="number" value={form[n.key] ?? ''} onChange={value => update(n.key, value)} />
        ))}
      </div>
      <button className="btn btn-primary" style={{ marginTop: 14 }}><Icon name="check" size={18} /> Save product</button>
    </form>
  )
}

function Field({ label, value, onChange, type = 'text', required = false }) {
  return (
    <label className="manual-field">
      <span>{label}</span>
      <input className="input" type={type} step={type === 'number' ? '0.01' : undefined} value={value} required={required} onChange={(event) => onChange(event.target.value)} />
    </label>
  )
}

function PortionControl({ amount, unit, label, onAmountChange, onUnitChange }) {
  const [open, setOpen] = useState(false)
  const selected = portionUnitOptions().find((option) => option.key === unit) || portionUnitOptions()[0]

  return (
    <div className="food-amount-input">
      <input
        type="number"
        min="0.01"
        max="10000"
        step="0.01"
        inputMode="decimal"
        aria-label={label}
        value={amount}
        onChange={(event) => onAmountChange(event.target.value)}
      />
      <div className="unit-picker">
        <button
          className={`unit-picker-button ${open ? 'open' : ''}`}
          type="button"
          aria-haspopup="listbox"
          aria-expanded={open}
          onClick={() => setOpen((value) => !value)}
        >
          <span>{selected.short}</span>
          <Icon name="chevronDown" size={15} />
        </button>
        {open && (
          <div className="unit-picker-menu" role="listbox">
            {portionUnitOptions().map((option) => (
              <button
                key={option.key}
                className={`unit-picker-option ${option.key === unit ? 'selected' : ''}`}
                type="button"
                role="option"
                aria-selected={option.key === unit}
                onClick={() => {
                  onUnitChange(option.key)
                  setOpen(false)
                }}
              >
                <span>{option.short}</span>
                <span>{unitLabel(option.key)}</span>
              </button>
            ))}
          </div>
        )}
      </div>
    </div>
  )
}

function BarcodeScanner({ onDetected, onClose }) {
  const videoRef = useRef(null)
  const [manualCode, setManualCode] = useState('')
  const [cameraError, setCameraError] = useState('')
  const handleDetected = useEffectEvent((barcode) => onDetected(barcode))

  useEffect(() => {
    let stopped = false
    let controls = null

    async function startCamera() {
      if (!window.isSecureContext) {
        setCameraError('Camera scanning needs HTTPS. Enter the barcode below instead.')
        return
      }
      if (!navigator.mediaDevices?.getUserMedia) {
        setCameraError('Camera scanning is unavailable in this browser. Enter the barcode below instead.')
        return
      }
      try {
        const { BrowserMultiFormatReader } = await import('@zxing/browser')
        if (stopped) return
        const reader = new BrowserMultiFormatReader()
        controls = await reader.decodeFromConstraints(
          { video: { facingMode: { ideal: 'environment' } }, audio: false },
          videoRef.current,
          (result, _error, scannerControls) => {
            if (!result || stopped) return
            scannerControls.stop()
            navigator.vibrate?.(80)
            handleDetected(result.getText())
          },
        )
        if (stopped) controls?.stop()
      } catch {
        setCameraError('Camera access was unavailable. Enter the barcode below instead.')
      }
    }

    void startCamera()
    return () => {
      stopped = true
      controls?.stop()
    }
  }, [])

  function submitManual(event) {
    event.preventDefault()
    if (manualCode.replace(/\D/g, '').length >= 8) onDetected(manualCode)
  }

  return (
    <div className="modal-backdrop">
      <div className="modal-card barcode-modal">
        <div className="between barcode-modal-heading">
          <div>
            <div className="h2">Scan product barcode</div>
            <p className="note">Point the camera at an EAN or UPC barcode.</p>
          </div>
          <button className="icon-btn" onClick={onClose} aria-label="Close barcode scanner"><Icon name="x" size={18} /></button>
        </div>
        <div className="barcode-camera">
          <video ref={videoRef} muted playsInline />
          <div className="barcode-viewfinder" />
        </div>
        {cameraError && <p className="note barcode-camera-note">{cameraError}</p>}
        <form onSubmit={submitManual} className="barcode-manual-form">
          <label className="field-label">Enter barcode manually</label>
          <div className="row">
            <input className="input" inputMode="numeric" autoComplete="off" placeholder="e.g. 3017624010701" value={manualCode} onChange={(event) => setManualCode(event.target.value.replace(/\D/g, ''))} />
            <button className="btn btn-primary btn-sm barcode-lookup-btn" disabled={manualCode.length < 8}>Find</button>
          </div>
        </form>
        <p className="note barcode-source-note">Product data from <a href="https://world.openfoodfacts.org/">Open Food Facts</a> (<a href="https://opendatacommons.org/licenses/odbl/1-0/">ODbL</a>) may be incomplete.</p>
      </div>
    </div>
  )
}

function Tot({ v, l, u }) {
  return (
    <div>
      <div className="h3" style={{ color: 'var(--green-800)' }}>{v}{v === 'Data unavailable' ? '' : u || ''}</div>
      <div className="note">{l}</div>
    </div>
  )
}

import { NUTRIENTS } from '../data/nutrients'
function topMicros(item) {
  const priority = priorityKeys(item)
  const byPriority = priority
    .map((key) => NUTRIENTS.find((n) => n.key === key))
    .filter((n) => n && item.nutrients[n.key] > 0)
  const remaining = NUTRIENTS.filter((n) =>
    (n.group === 'vitamin' || n.group === 'mineral' || n.group === 'fattyAcid') &&
    item.nutrients[n.key] > 0 &&
    !byPriority.find((p) => p.key === n.key),
  )
  return [...byPriority, ...remaining].slice(0, 6)
}
function allMicros(nutrients) {
  return NUTRIENTS.filter((n) => (n.group === 'vitamin' || n.group === 'mineral' || n.group === 'fattyAcid'))
    .map((n) => ({ ...n, value: nutrients[n.key] }))
}
function round(v) { return v == null ? 'Data unavailable' : Math.round(v * 100) / 100 }

function priorityKeys(item) {
  const name = item.name.toLowerCase()
  if (name.includes('salmon')) return ['omega3', 'EPA', 'DHA', 'vitaminD', 'vitaminB12', 'selenium', 'potassium', 'phosphorus']
  if (name.includes('steak') || name.includes('beef')) return ['saturatedFat', 'iron', 'zinc', 'vitaminB12', 'selenium']
  if (name.includes('chicken')) return ['vitaminB3', 'vitaminB6', 'phosphorus', 'selenium']
  if (name.includes('spinach')) return ['vitaminK', 'vitaminA', 'vitaminB9', 'iron', 'magnesium', 'potassium', 'fibre']
  if (name.includes('orange')) return ['vitaminC', 'potassium', 'fibre', 'sugar']
  return ['omega3', 'vitaminD', 'vitaminB12', 'iron', 'calcium', 'magnesium', 'zinc', 'potassium', 'fibre']
}
