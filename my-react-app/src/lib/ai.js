import { ALIAS_INDEX } from '../data/foods.js'
import { FALLBACK_FOODS } from '../data/foodDatabase.js'
import { NUTRIENTS, NUTRIENT_MAP, emptyTotals } from '../data/nutrients.js'
import { getTargets, rawPct, CAP_NUTRIENTS } from '../data/targets.js'
import { mergeNutrients, scaleNutrients } from '../utils/nutrientMapper.js'
import { findCustomExclusionConflicts, findPresetConflicts } from '../utils/exclusions.js'
export { parseExclusionText } from '../utils/exclusions.js'

/* ============================================================
   FOOD PARSING  — "200g chicken breast and 1 cup of rice"
   ============================================================ */

const WORD_NUM = {
  a: 1, an: 1, one: 1, two: 2, three: 3, four: 4, five: 5, six: 6,
  half: 0.5, quarter: 0.25,
}
const UNIT_ALIAS = {
  grams: 'g', gram: 'g', cups: 'cup', bowls: 'bowl', glasses: 'glass', slices: 'slice',
  pieces: 'piece', eggs: 'egg', fillets: 'fillet', cans: 'can', servings: 'serving', plate: 'serving',
}

function normalizeUnit(u) {
  return UNIT_ALIAS[u] || u
}

// Parse a single fragment like "200g chicken breast" or "1 cup of rice"
function parseFragment(fragment) {
  const text = fragment.toLowerCase().trim()
  if (!text) return null

  // Find the food by longest matching alias.
  const match = ALIAS_INDEX.find((entry) => text.includes(entry.alias))
  if (!match) return null
  const food = match.food

  // Extract quantity + unit.
  let qty = null
  let unit = null

  // pattern: number immediately followed by unit e.g. 200g, 250ml
  const glued = text.match(/(\d+(?:\.\d+)?)\s*(kg|g|ml|l)\b/)
  if (glued) {
    qty = parseFloat(glued[1])
    unit = glued[2]
  } else {
    // number (or word number) then optional unit word
    const numMatch = text.match(/(\d+(?:\.\d+)?|half|quarter|a|an|one|two|three|four|five|six)\s*(cup|cups|bowl|glass|slice|slices|piece|pieces|medium|small|large|handful|egg|eggs|fillet|can|serving|breast|steak|pot|block)?/)
    if (numMatch) {
      qty = WORD_NUM[numMatch[1]] ?? parseFloat(numMatch[1])
      if (numMatch[2]) unit = numMatch[2]
    }
  }

  // Fall back to the food's default portion.
  if (qty == null || Number.isNaN(qty)) {
    qty = food.defaultPortion.qty
    unit = food.defaultPortion.unit
  }
  if (!unit) unit = food.defaultPortion.unit
  unit = normalizeUnit(unit)

  return scaleFood(food, qty, unit)
}

// Given a food, qty, unit -> compute grams and scaled nutrients.
export function scaleFood(food, qty, unit) {
  let grams
  if (unit === 'kg') grams = qty * 1000
  else if (unit === 'l') grams = qty * 1000
  else if (unit === 'ml') grams = qty // approx 1ml ≈ 1g for our foods
  else if (unit === 'g') grams = qty
  else {
    const unitGrams = food.portions[unit] || food.portions.serving || 100
    grams = qty * unitGrams
  }

  const factor = grams / 100
  const nutrients = {}
  for (const n of NUTRIENTS) {
    nutrients[n.key] = Math.round(((food.per100[n.key] || 0) * factor) * 10) / 10
  }
  enrichDerivedNutrients(nutrients, food, factor)

  const portionLabel = formatPortion(qty, unit, grams)

  return {
    id: food.id + '_' + Math.random().toString(36).slice(2, 7),
    foodId: food.id,
    name: food.name,
    emoji: food.emoji,
    tags: food.tags,
    qty,
    unit,
    grams: Math.round(grams),
    portion: portionLabel,
    nutrients,
  }
}

function enrichDerivedNutrients(nutrients, food, factor) {
  const explicit = food.per100 || {}
  const setIfMissing = (key, per100Value) => {
    if (explicit[key] != null || nutrients[key] > 0) return
    nutrients[key] = Math.round((per100Value * factor) * 10) / 10
  }
  const setScaledIfMissing = (key, value) => {
    if (explicit[key] != null || nutrients[key] > 0) return
    nutrients[key] = Math.round(value * 10) / 10
  }

  setIfMissing('netCarbs', Math.max(0, (explicit.carbs || 0) - (explicit.fibre || 0)))

  const fat = explicit.fat || 0
  if (fat > 0) {
    const tags = food.tags || []
    const isFish = tags.includes('fish')
    const isNuts = tags.includes('nuts') || food.id === 'pumpkin_seeds'
    const isAvocado = food.id === 'avocado'
    setIfMissing('saturatedFat', fat * (tags.includes('dairy') ? 0.6 : tags.includes('meat') ? 0.35 : 0.18))
    setIfMissing('monoFat', fat * (isAvocado ? 0.65 : isNuts ? 0.45 : 0.35))
    setIfMissing('polyFat', fat * (isNuts ? 0.35 : isFish ? 0.28 : 0.22))
    setIfMissing('transFat', 0)
    setIfMissing('omega3', fat * (isFish ? 0.18 : food.id === 'spinach' ? 0.02 : 0))
    setIfMissing('omega6', fat * (isNuts || food.id === 'pumpkin_seeds' ? 0.25 : 0.05))
  }

  const tags = food.tags || []
  if (tags.includes('egg')) setIfMissing('cholesterol', 372)
  else if (tags.includes('meat') || tags.includes('fish')) setIfMissing('cholesterol', 70)
  else if (tags.includes('dairy')) setIfMissing('cholesterol', 18)

  setIfMissing('addedSugar', 0)
  setIfMissing('vitD1', 0)
  setIfMissing('vitD2', 0)
  setIfMissing('vitD3', explicit.vitD || 0)
  setScaledIfMissing('vitF', (nutrients.omega3 || 0) + (nutrients.omega6 || 0))
  setIfMissing('vitG', explicit.vitB2 || 0)
  setIfMissing('vitK1', explicit.vitK || 0)
  setIfMissing('vitK2', tags.includes('dairy') ? 8 : 0)
  setIfMissing('choline', tags.includes('egg') ? 294 : tags.includes('meat') || tags.includes('fish') ? 75 : 15)
  setIfMissing('phosphorus', (explicit.protein || 0) * 12)
  setIfMissing('chloride', (explicit.sodium || 0) * 1.5)
  setIfMissing('alcohol', 0)
}

function formatPortion(qty, unit, grams) {
  if (unit === 'g') return `${Math.round(grams)} g`
  if (unit === 'ml') return `${Math.round(grams)} ml`
  const unitName = qty === 1 ? unit : unit + (unit.endsWith('s') ? '' : 's')
  const q = qty % 1 === 0 ? qty : qty
  return `${q} ${unitName} (${Math.round(grams)} g)`
}

// Main parser used by Log Food page.
export function parseMeal(input) {
  const fragments = input
    .replace(/\band\b/gi, ',')
    .replace(/\bwith\b/gi, ',')
    .replace(/\bplus\b/gi, ',')
    .replace(/\+/g, ',')
    .replace(/\bof\b/gi, ' ')
    .split(/[,\n]/)

  const items = []
  for (const frag of fragments) {
    const item = parseFragment(frag)
    if (item && !items.find((i) => i.foodId === item.foodId)) items.push(item)
  }
  return items
}

/* ============================================================
   TOTALS + ANALYSIS
   ============================================================ */

export function sumNutrients(logItems) {
  const totals = emptyTotals()
  const available = {}
  for (const n of NUTRIENTS) available[n.key] = logItems.length === 0
  for (const item of logItems) {
    const resolvedNutrients = resolveLoggedNutrients(item)
    for (const n of NUTRIENTS) {
      const value = resolvedNutrients?.[n.key]
      totals[n.key] += value || 0
      available[n.key] = true
    }
  }
  for (const k in totals) totals[k] = Math.round(totals[k] * 10) / 10
  totals.__available = available
  return totals
}

function resolveLoggedNutrients(item) {
  if (!item?.nutrients) return emptyTotals()
  const fallbackFood = getFallbackFood(item.foodId) || matchFallbackFood(item)
  if (!fallbackFood) return fillMissingNutrients(item.nutrients)
  const grams = Number(item.grams) || fallbackFood.defaultGrams || 100
  const fallbackNutrients = scaleNutrients(fallbackFood.nutrientsPer100g, grams)
  return fillMissingNutrients(mergeNutrients(item.nutrients, fallbackNutrients))
}

function matchFallbackFood(item) {
  const name = String(item?.name || '').toLowerCase()
  return FALLBACK_FOODS.find((food) =>
    food.name.toLowerCase() === name ||
    food.aliases?.includes(name) ||
    food.aliases?.some((alias) => name.includes(alias) || alias.includes(name)),
  )
}

function fillMissingNutrients(nutrients = {}) {
  const complete = emptyTotals()
  for (const nutrient of NUTRIENTS) {
    const value = nutrients[nutrient.key]
    complete[nutrient.key] = value == null ? 0 : value
  }
  return complete
}

// Returns { low: [...], high: [...], onTrack: [...] } keyed nutrient analysis.
export function analyzeDay(totals, profile) {
  const targets = getTargets(profile)
  const rows = NUTRIENTS.filter((n) => n.key !== 'calories').map((n) => {
    const value = totals[n.key] || 0
    const unavailable = totals.__available && !totals.__available[n.key]
    const target = targets[n.key]
    const isCap = CAP_NUTRIENTS.includes(n.key)
    const noTarget = !target && !isCap
    const p = target ? rawPct(value, target) : isCap ? (value > 0 ? 101 : 0) : 100
    let status
    if (noTarget) status = 'ok'
    else if (isCap) status = p > 100 ? 'over' : 'ok'
    else if (p >= 85) status = 'high'
    else if (p >= 50) status = 'mid'
    else status = 'low'
    return { ...n, value: unavailable ? null : value, target, pct: Math.min(100, p), rawPct: p, status, isCap, noTarget, unavailable }
  })

  const low = rows.filter((r) => !r.unavailable && !r.isCap && !r.noTarget && r.rawPct < 50).sort((a, b) => a.rawPct - b.rawPct)
  const high = rows.filter((r) => !r.unavailable && !r.isCap && !r.noTarget && r.rawPct >= 85)
  const over = rows.filter((r) => !r.unavailable && r.isCap && r.rawPct > 100)
  return { rows, low, high, over, targets }
}

// Overall daily "score" 0-100 based on coverage + balance.
export function dayScore(totals, profile) {
  const { rows } = analyzeDay(totals, profile)
  const tracked = rows.filter((r) => !r.unavailable && !r.isCap && !r.noTarget)
  if (tracked.length === 0) return 0
  const avg = tracked.reduce((s, r) => s + Math.min(100, r.rawPct), 0) / tracked.length
  // gentle curve so a partial day still feels rewarding
  return Math.max(0, Math.min(100, Math.round(40 + avg * 0.6)))
}

export function analyzeWeeklyTrends(days = {}, profile = {}) {
  const entries = Object.entries(days)
    .filter(([, day]) => Array.isArray(day.logs) && day.logs.length > 0)
    .sort(([a], [b]) => a.localeCompare(b))
    .slice(-7)

  if (!entries.length) return { rows: [], low: [], loggedDays: 0 }

  const targets = getTargets(profile)
  const buckets = new Map()
  for (const [, day] of entries) {
    const totals = sumNutrients(day.logs)
    const analysis = analyzeDay(totals, profile)
    for (const row of analysis.rows) {
      if (row.unavailable || row.isCap || row.noTarget || !row.target) continue
      const current = buckets.get(row.key) || { ...row, totalPct: 0, lowDays: 0, days: 0 }
      current.totalPct += row.rawPct
      current.lowDays += row.rawPct < 70 ? 1 : 0
      current.days += 1
      buckets.set(row.key, current)
    }
  }

  const rows = [...buckets.values()].map((row) => {
    const avgPct = Math.round(row.totalPct / row.days)
    return {
      ...row,
      target: targets[row.key],
      rawPct: avgPct,
      pct: Math.min(100, avgPct),
      status: avgPct < 50 ? 'low' : avgPct < 70 ? 'mid' : 'ok',
      trend: true,
    }
  })
  const low = rows
    .filter((row) => row.rawPct < 70 && row.lowDays >= Math.max(1, Math.ceil(entries.length / 2)))
    .sort((a, b) => a.rawPct - b.rawPct)

  return { rows, low, loggedDays: entries.length }
}

/* ============================================================
   AI SUMMARY TEXT
   ============================================================ */

export function buildSummary(totals, profile) {
  const { low, high } = analyzeDay(totals, profile)
  if (Object.values(totals).every((v) => v === 0)) {
    return 'Log your first meal and I’ll break down exactly what your body is getting — and what it still needs today.'
  }
  const lowNames = low.slice(0, 3).map((r) => r.label)
  const highNames = high.slice(0, 2).map((r) => r.label)

  let s = ''
  if (lowNames.length) {
    s += `You're low on ${listJoin(lowNames)} today. `
  } else {
    s += `Great balance so far — most nutrients are on track. `
  }
  if (highNames.length) {
    s += `You've already had plenty of ${listJoin(highNames)}. `
  }
  if (lowNames.length) {
    const suggestFruit = low.some((r) => ['vitaminC', 'vitaminA', 'fibre', 'vitaminB9'].includes(r.key))
    s += suggestFruit
      ? `Your next meal can be lighter and include fruit or vegetables to fill the gaps.`
      : `Aim your next meal at those nutrients to round out the day.`
  }
  return s.trim()
}

function listJoin(arr) {
  if (arr.length <= 1) return arr.join('')
  return arr.slice(0, -1).join(', ') + ' and ' + arr[arr.length - 1]
}

/* ============================================================
   DIETARY / ALLERGY / MEDICAL FILTERING
   ============================================================ */

// Returns { ok:boolean, conflicts:[strings] } for a food given profile prefs.
export function checkFood(tags = [], profile = {}, foods = []) {
  const conflicts = findPresetConflicts(tags, profile)
  conflicts.push(...findCustomExclusionConflicts(tags, foods, profile))
  // dedupe
  const uniq = [...new Set(conflicts)]
  return { ok: uniq.length === 0, conflicts: uniq }
}

/* ============================================================
   RECOMMENDATION ENGINE
   ============================================================ */

// Meal candidates: composed of real foods, tagged with which nutrients they boost.
const MEAL_CANDIDATES = [
  {
    name: 'Orange + Greek yoghurt + oats', emoji: '🍊', portion: '1 bowl (about 250g)',
    foods: ['orange', 'greek_yoghurt', 'oats'], boosts: ['vitaminC', 'fibre', 'calcium'],
    reason: 'Boosts vitamin C, fibre, and calcium to support immunity and digestion — without adding more meat.',
  },
  {
    name: 'Spinach + banana smoothie', emoji: '🥬', portion: '1 glass (about 300ml)',
    foods: ['spinach', 'banana', 'milk'], boosts: ['iron', 'vitaminA', 'vitaminB9', 'potassium'],
    reason: 'Supports energy, eye health, and cell function with iron, vitamin A, and folate.',
  },
  {
    name: 'Avocado toast + berries', emoji: '🥑', portion: '1 plate',
    foods: ['avocado', 'bread'], boosts: ['fat', 'fibre', 'vitaminE', 'vitaminK'],
    reason: 'Provides lasting energy, supports heart health, and adds antioxidants.',
  },
  {
    name: 'Lentil & spinach bowl', emoji: '🫘', portion: '1 bowl (about 300g)',
    foods: ['lentils', 'spinach'], boosts: ['iron', 'fibre', 'protein', 'vitaminB9'],
    reason: 'Plant-based iron and fibre. Pair with the vitamin C to help your body absorb the iron.',
  },
  {
    name: 'Kiwi + almonds snack', emoji: '🥝', portion: '2 kiwi + small handful',
    foods: ['kiwi', 'almonds'], boosts: ['vitaminC', 'vitaminE', 'magnesium', 'fibre'],
    reason: 'A light snack rich in vitamin C and vitamin E to top up antioxidants.',
  },
  {
    name: 'Salmon + broccoli', emoji: '🐠', portion: '1 fillet + 1 cup',
    foods: ['salmon', 'broccoli'], boosts: ['vitaminD', 'protein', 'vitaminK', 'vitaminC'],
    reason: 'Vitamin D and quality protein with vitamin-K-rich greens.',
  },
  {
    name: 'Broccoli + sweet potato', emoji: '🥦', portion: '1 plate',
    foods: ['broccoli', 'sweet_potatoes'], boosts: ['vitaminA', 'vitaminC', 'fibre', 'potassium'],
    reason: 'A colourful plate loaded with vitamin A, vitamin C, and fibre.',
  },
  {
    name: 'Pumpkin seeds + yoghurt', emoji: '🎃', portion: '1 pot + small handful',
    foods: ['pumpkin_seeds', 'yoghurt'], boosts: ['magnesium', 'zinc', 'calcium', 'iron'],
    reason: 'Great for magnesium, zinc, and calcium to support muscles and bones.',
  },
  {
    name: 'Carrot & orange plate', emoji: '🥕', portion: '2 carrots + 1 orange',
    foods: ['carrots', 'orange'], boosts: ['vitaminA', 'vitaminC', 'fibre'],
    reason: 'A crunchy, low-calorie way to boost vitamin A and vitamin C.',
  },
  {
    name: 'Bean & tofu salad', emoji: '🥗', portion: '1 bowl',
    foods: ['kidney_beans', 'tofu', 'spinach'], boosts: ['protein', 'iron', 'calcium', 'fibre'],
    reason: 'Plant protein with iron and calcium — filling without red meat.',
  },
  {
    name: 'Salmon + sweet potato + broccoli', emoji: '🐠', portion: '1 plate',
    foods: ['salmon', 'sweet_potatoes', 'broccoli'], boosts: ['omega3', 'EPA', 'DHA', 'vitaminD', 'vitaminB12', 'vitaminC', 'potassium'],
    reason: 'Covers omega-3, vitamin D, B12, potassium, and vitamin C with a nutrient-dense plate.',
  },
  {
    name: 'Eggs + yoghurt + orange', emoji: '🥚', portion: '2 eggs + 1 pot + 1 orange',
    foods: ['eggs', 'greek_yoghurt', 'orange'], boosts: ['choline', 'vitaminB12', 'vitaminB2', 'vitaminD', 'vitaminC', 'calcium'],
    reason: 'Useful for choline, B vitamins, vitamin D, calcium, and vitamin C.',
  },
  {
    name: 'Oats + pumpkin seeds + banana', emoji: '🥣', portion: '1 bowl',
    foods: ['oats', 'pumpkin_seeds', 'banana'], boosts: ['magnesium', 'zinc', 'vitaminB1', 'fibre', 'potassium'],
    reason: 'A mineral-rich bowl for magnesium, zinc, fibre, potassium, and B vitamins.',
  },
  {
    name: 'Tofu + broccoli rice bowl', emoji: '🍚', portion: '1 bowl',
    foods: ['tofu', 'broccoli', 'white_rice'], boosts: ['calcium', 'iron', 'vitaminC', 'vitaminK', 'protein'],
    reason: 'Plant protein with calcium, iron, vitamin C, and vitamin K-rich vegetables.',
  },
  {
    name: 'Sardines + wholegrain toast', emoji: '🐟', portion: '1 plate',
    foods: ['sardines', 'bread'], boosts: ['omega3', 'EPA', 'DHA', 'vitaminD', 'vitaminB12', 'calcium'],
    reason: 'Strong omega-3, EPA, DHA, vitamin D, B12, and calcium support from oily fish.',
  },
  {
    name: 'Mackerel + potatoes + greens', emoji: '🐟', portion: '1 plate',
    foods: ['mackerel', 'potatoes', 'spinach'], boosts: ['omega3', 'EPA', 'DHA', 'vitaminD', 'vitaminK', 'potassium'],
    reason: 'Oily fish plus greens helps omega-3, vitamin D, potassium, and vitamin K.',
  },
  {
    name: 'Chia, flax + yoghurt bowl', emoji: '🌱', portion: '1 bowl',
    foods: ['chia_seeds', 'flax_seeds', 'greek_yoghurt'], boosts: ['omega3', 'ALA', 'fibre', 'calcium', 'magnesium'],
    reason: 'Plant omega-3 ALA, fibre, magnesium, and calcium in a compact bowl.',
  },
  {
    name: 'Walnuts + berries snack', emoji: '🫐', portion: '1 snack bowl',
    foods: ['walnuts', 'blueberries'], boosts: ['omega3', 'ALA', 'fibre', 'manganese', 'vitaminK'],
    reason: 'Plant omega-3 from walnuts with fibre and antioxidant-rich berries.',
  },
  {
    name: 'Beef liver + peppers', emoji: '🥩', portion: '1 small plate',
    foods: ['beef_liver', 'peppers'], boosts: ['iron', 'vitaminB12', 'vitaminA', 'copper', 'vitaminC'],
    reason: 'Very rich in iron and B12, paired with vitamin C peppers to support iron absorption.',
  },
  {
    name: 'Fortified cereal + milk', emoji: '🥣', portion: '1 bowl',
    foods: ['fortified_cereal', 'milk'], boosts: ['vitaminD', 'vitaminB12', 'iron', 'calcium', 'vitaminB9'],
    reason: 'A practical option for vitamin D, B vitamins, iron, and calcium when fortified foods fit.',
  },
  {
    name: 'Strawberries + kiwi + orange', emoji: '🍓', portion: '1 fruit bowl',
    foods: ['strawberries', 'kiwi', 'orange'], boosts: ['vitaminC', 'fibre', 'potassium'],
    reason: 'High vitamin C fruit bowl with fibre and potassium.',
  },
]

const RECOMMENDATION_SKIP_TAGS = new Set(['oil', 'processed'])
const RECOMMENDATION_SKIP_IDS = new Set(['butter', 'bacon', 'sausages', 'ham'])

// Score each candidate against the day's missing nutrients.
export function recommend(totals, profile, limit = 4, day = {}, context = {}) {
  const { rows, low, high, over } = analyzeDay(totals, profile)
  const weekly = analyzeWeeklyTrends(context.days || {}, profile)
  const highKeys = high.map((r) => r.key)
  const proteinHigh = highKeys.includes('protein')
  const nicotineLoad = nicotineScore(day)
  const scoringLow = [...low]
  for (const trendRow of weekly.low) {
    if (!scoringLow.some((row) => row.key === trendRow.key)) {
      scoringLow.push({ ...trendRow, rawPct: Math.min(trendRow.rawPct, 65), trend: true })
    }
  }
  if (nicotineLoad > 0) {
    const vitC = rows.find((r) => r.key === 'vitaminC')
    if (vitC) {
      const target = vitC.target + 35
      const pct = rawPct(totals.vitaminC || 0, target)
      if (pct < 85 && !scoringLow.some((r) => r.key === 'vitaminC')) {
        scoringLow.push({ ...vitC, target, rawPct: pct, pct: Math.min(100, pct), status: pct >= 50 ? 'mid' : 'low' })
      }
    }
  }

  const candidatePool = [...MEAL_CANDIDATES, ...buildFoodCandidates(scoringLow)]
  const scored = candidatePool.map((meal) => {
    // build combined nutrient contribution for tag/conflict checks
    const mealFoods = meal.foods.map(getFallbackFood).filter(Boolean)
    const tags = [...new Set(mealFoods.flatMap((food) => food.tags || []))]
    const check = checkFood(tags, profile, [...mealFoods, meal.name])

    let score = 0
    const helps = new Set()
    const nut = combinedNutrients(meal.foods)

    // Score against the full expanded nutrient system, not just manual labels.
    for (const row of scoringLow) {
      const contribution = rawPct(nut[row.key] || 0, row.target)
      if (contribution <= 0) continue
      const deficiencyWeight = Math.max(0.5, (100 - row.rawPct) / 50) * (row.trend ? 0.75 : 1)
      score += Math.min(14, contribution) * deficiencyWeight
      if (contribution >= 4) helps.add(row.key)
    }

    // Manual boosts remain as human-friendly hints when the data is sparse.
    meal.boosts.forEach((b, i) => {
      if (scoringLow.some((r) => r.key === b)) {
        score += (3 - Math.min(2, i)) * 2
        helps.add(b)
      }
    })

    // avoid piling on nutrients already high (esp. protein)
    if (proteinHigh && tags.some((t) => ['meat', 'beef', 'poultry'].includes(t))) {
      score -= 12
    }
    // medical safety adjustments
    const conditions = profile.conditions || []
    const warnings = []
    if (conditions.includes('high_bp') && nut.sodium > 400) { warnings.push('Higher in sodium — go easy on added salt.'); score -= 3 }
    if (conditions.includes('diabetes') && nut.sugar > 18) { warnings.push('Naturally higher in sugar — balance with protein or fibre.'); score -= 2 }
    if ((conditions.includes('low_iron') || conditions.includes('anaemia')) && helps.has('iron')) score += 4

    for (const capped of over) {
      const contribution = rawPct(nut[capped.key] || 0, capped.target)
      if (contribution > 8) score -= Math.min(14, contribution)
    }

    // Nicotine use pushes antioxidant and vitamin C foods up, while still respecting missing nutrients.
    if (nicotineLoad > 0) {
      const antioxidantScore = antioxidantContribution(nut)
      score += Math.min(40, antioxidantScore * nicotineLoad)
      if ((nut.vitaminC || 0) > 10) helps.add('vitaminC')
      const antioxidantKeys = ['vitaminA', 'vitaminE', 'vitaminK', 'selenium', 'zinc', 'fibre']
      antioxidantKeys.forEach((key) => {
        if ((nut[key] || 0) > 0) helps.add(key)
      })
      if (antioxidantScore > 0) {
        warnings.push('Nicotine logged today — vitamin C and antioxidant-rich foods are prioritised. Reducing or stopping nicotine is still the best step.')
      }
    }

    return { meal, tags, check, score, helps: helps.size ? [...helps] : meal.boosts.slice(0, 4), warnings }
  })

  const safe = scored.filter((s) => s.check.ok)
  safe.sort((a, b) => b.score - a.score)
  const chosen = dedupeRecommendations(safe).slice(0, limit)

  const dietLabel = (profile.diets && profile.diets[0]) ? prettyDiet(profile.diets[0]) : 'Balanced'

  return chosen.map((s) => ({
    ...s.meal,
    portion: recommendedPortion(s.meal, totals, profile),
    reason: s.meal.reason || buildRecommendationReason(s.helps, s.meal),
    helps: s.helps,
    fits: dietLabel,
    allergenSafe: s.check.ok,
    conflicts: s.check.conflicts,
    warnings: s.warnings,
    nutrientLabels: s.helps.map((k) => NUTRIENT_MAP[k]?.label || k),
  }))
}

function buildFoodCandidates(scoringLow) {
  const lowKeys = scoringLow.map((row) => row.key)
  const seenNames = new Set()

  return FALLBACK_FOODS
    .filter((food) => shouldConsiderFood(food, seenNames))
    .map((food) => {
      const nutrients = scaleNutrients(food.nutrientsPer100g, food.defaultGrams || 100)
      const boosts = nutrientStrengths(food, scoringLow, nutrients).slice(0, 5)
      const backupBoosts = topFoodNutrients(food, nutrients).slice(0, 5)
      const finalBoosts = boosts.length ? boosts : backupBoosts.filter((key) => lowKeys.includes(key)).slice(0, 4)
      if (!finalBoosts.length) return null
      const labels = finalBoosts.map((key) => NUTRIENT_MAP[key]?.label || key)
      return {
        name: food.name,
        emoji: emojiForTags(food.tags || []),
        foods: [food.id],
        boosts: finalBoosts,
        reason: `${food.name} is a strong match for ${listJoin(labels.slice(0, 3))}, based on what you are currently missing today.`,
      }
    })
    .filter(Boolean)
}

function shouldConsiderFood(food, seenNames) {
  if (!food?.id || !food?.name || !food?.nutrientsPer100g) return false
  if (RECOMMENDATION_SKIP_IDS.has(food.id)) return false
  if ((food.tags || []).some((tag) => RECOMMENDATION_SKIP_TAGS.has(tag))) return false
  const name = food.name.toLowerCase()
  if (seenNames.has(name)) return false
  seenNames.add(name)
  return true
}

function nutrientStrengths(food, lowRows, nutrients) {
  return lowRows
    .map((row) => {
      const contribution = rawPct(nutrients[row.key] || 0, row.target)
      const urgency = Math.max(0.5, (100 - row.rawPct) / 45)
      return { key: row.key, score: contribution * urgency }
    })
    .filter((item) => item.score >= 4)
    .sort((a, b) => b.score - a.score)
    .map((item) => item.key)
}

function topFoodNutrients(food, nutrients) {
  return NUTRIENTS
    .filter((nutrient) => !CAP_NUTRIENTS.includes(nutrient.key) && nutrient.key !== 'calories')
    .map((nutrient) => ({
      key: nutrient.key,
      score: rawPct(nutrients[nutrient.key] || 0, getTargets({})[nutrient.key]),
    }))
    .filter((item) => item.score >= 8)
    .sort((a, b) => b.score - a.score)
    .map((item) => item.key)
}

function dedupeRecommendations(scored) {
  const seenFoods = new Set()
  const seenNames = new Set()
  const result = []
  for (const item of scored) {
    const nameKey = item.meal.name.toLowerCase()
    const foodKey = item.meal.foods.join('|')
    if (seenNames.has(nameKey) || seenFoods.has(foodKey)) continue
    seenNames.add(nameKey)
    seenFoods.add(foodKey)
    result.push(item)
  }
  return result
}

function buildRecommendationReason(helps, meal) {
  const labels = helps.map((key) => NUTRIENT_MAP[key]?.label || key).slice(0, 3)
  if (!labels.length) return meal.reason
  return `${meal.name} helps top up ${listJoin(labels)} based on your current nutrient gaps.`
}

function emojiForTags(tags = []) {
  if (tags.includes('fish')) return '🐟'
  if (tags.includes('shellfish')) return '🦐'
  if (tags.includes('meat')) return '🥩'
  if (tags.includes('egg')) return '🥚'
  if (tags.includes('dairy')) return '🥛'
  if (tags.includes('fruit')) return '🍊'
  if (tags.includes('vegetable')) return '🥦'
  if (tags.includes('nuts') || tags.includes('seeds')) return '🥜'
  if (tags.includes('soy') || tags.includes('legume')) return '🫘'
  return '🍽️'
}

function nicotineScore(day = {}) {
  const cigarettes = Number(day.cigarettes) || 0
  const vapePuffs = Number(day.vapePuffs) || 0
  const snus = Number(day.snus) || 0
  return cigarettes * 2 + Math.ceil(vapePuffs / 20) + snus * 2
}

function combinedNutrients(foodIds) {
  const t = emptyTotals()
  foodIds.forEach((fid) => {
    const f = getFallbackFood(fid)
    if (!f) return
    const nutrients = scaleNutrients(f.nutrientsPer100g, f.defaultGrams || 100)
    for (const n of NUTRIENTS) t[n.key] += nutrients[n.key] || 0
  })
  for (const k in t) t[k] = Math.round(t[k] * 10) / 10
  return t
}

function getFallbackFood(id) {
  return FALLBACK_FOODS.find((food) => food.id === id)
}

function recommendedPortion(meal, totals, profile) {
  const targets = getTargets(profile)
  const nut = combinedNutrients(meal.foods)
  const mealCalories = Math.max(1, nut.calories || 1)
  const remainingCalories = Math.max(0, targets.calories - (totals.calories || 0))
  const desiredCalories = clamp(remainingCalories ? remainingCalories * 0.35 : targets.calories * 0.12, 180, 560)
  const scale = clamp(desiredCalories / mealCalories, 0.65, 1.35)
  const parts = meal.foods.map((fid) => {
    const food = getFallbackFood(fid)
    if (!food) return null
    return formatServingPart(food, scale)
  }).filter(Boolean)
  return parts.join(' + ')
}

function formatServingPart(food, scale) {
  const grams = roundServing((food.defaultGrams || 100) * scale)
  return `${grams}g ${food.name.toLowerCase()}`
}

function roundServing(value, step = 5) {
  if (step < 1) return Math.max(step, Math.round(value / step) * step)
  return Math.max(step, Math.round(value / step) * step)
}

function clamp(value, min, max) {
  return Math.max(min, Math.min(max, value))
}

function antioxidantContribution(nut) {
  return (
    rawPct(nut.vitaminC || 0, 90) * 0.35 +
    rawPct(nut.vitaminA || 0, 800) * 0.12 +
    rawPct(nut.vitaminE || 0, 15) * 0.2 +
    rawPct(nut.vitaminK || 0, 120) * 0.08 +
    rawPct(nut.selenium || 0, 55) * 0.1 +
    rawPct(nut.zinc || 0, 11) * 0.08 +
    rawPct(nut.fibre || 0, 30) * 0.07
  ) / 10
}

function prettyDiet(d) {
  return ({
    vegan: 'Vegan', vegetarian: 'Vegetarian', pescatarian: 'Pescatarian',
    halal: 'Halal', kosher: 'Kosher', no_beef: 'No beef', none: 'No restriction',
    custom: 'Custom', custom_religion: 'Custom religious or cultural rule',
  })[d] || d
}

/* ============================================================
   MEDICAL TIPS  (nutrition guidance, not medical advice)
   ============================================================ */

export const MEDICAL_TIPS = {
  low_iron: {
    title: 'Low iron',
    tip: 'Iron-rich foods like spinach, lentils, beans, pumpkin seeds and fortified cereals can help. Pair them with vitamin C foods (orange, kiwi, peppers) to boost absorption.',
  },
  anaemia: {
    title: 'Anaemia',
    tip: 'Focus on iron and folate — leafy greens, lentils, beans. Combine with vitamin C to help absorption.',
  },
  diabetes: {
    title: 'Diabetes',
    tip: 'Favour balanced meals with fibre and protein, and go easy on high-sugar foods and drinks to help steady energy.',
  },
  high_bp: {
    title: 'High blood pressure',
    tip: 'Lower-sodium choices help — fresh vegetables, fruit, and potassium-rich foods like banana and sweet potato. Watch added salt.',
  },
  high_cholesterol: {
    title: 'High cholesterol',
    tip: 'Soluble fibre (oats, beans), healthy fats (avocado, nuts, salmon) and plenty of vegetables are supportive choices.',
  },
  vit_d_deficiency: {
    title: 'Vitamin D deficiency',
    tip: 'Salmon, eggs, and fortified foods add vitamin D. Safe sun exposure helps too.',
  },
  ibs: {
    title: 'IBS',
    tip: 'Gentle, well-tolerated foods and steady fibre can help — everyone is different, so notice your own triggers.',
  },
  kidney: {
    title: 'Kidney issues',
    tip: 'Portion of protein, sodium and potassium may need care. Speak with your care team about targets that fit you.',
  },
}

export const DISCLAIMER =
  'This is general nutrition guidance, not medical advice. Consider speaking to a healthcare professional before making big changes or taking supplements.'
