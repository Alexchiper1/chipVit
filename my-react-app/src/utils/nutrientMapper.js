import { NUTRIENTS, LEGACY_NUTRIENT_ALIASES } from '../data/nutrients.js'

const FDC_MAP = [
  ['calories', ['energy', 'energy (atwater general factors)', 'energy (atwater specific factors)'], 'kcal'],
  ['protein', ['protein'], 'g'],
  ['carbohydrates', ['carbohydrate, by difference', 'carbohydrate'], 'g'],
  ['fat', ['total lipid (fat)', 'total lipid', 'total fat'], 'g'],
  ['saturatedFat', ['fatty acids, total saturated', 'saturated fat'], 'g'],
  ['monounsaturatedFat', ['fatty acids, total monounsaturated'], 'g'],
  ['polyunsaturatedFat', ['fatty acids, total polyunsaturated'], 'g'],
  ['transFat', ['fatty acids, total trans'], 'g'],
  ['fibre', ['fiber, total dietary', 'fibre'], 'g'],
  ['sugar', ['sugars, total including nlea', 'sugars, total'], 'g'],
  ['sodium', ['sodium, na'], 'mg'],
  ['cholesterol', ['cholesterol'], 'mg'],
  ['vitaminA', ['vitamin a, rae', 'vitamin a'], 'µg'],
  ['vitaminB1', ['thiamin'], 'mg'],
  ['vitaminB2', ['riboflavin'], 'mg'],
  ['vitaminB3', ['niacin'], 'mg'],
  ['vitaminB5', ['pantothenic acid'], 'mg'],
  ['vitaminB6', ['vitamin b-6', 'vitamin b6'], 'mg'],
  ['vitaminB7', ['biotin'], 'µg'],
  ['vitaminB9', ['folate, dfe'], 'µg'],
  ['vitaminB12', ['vitamin b-12', 'vitamin b12'], 'µg'],
  ['vitaminC', ['vitamin c, total ascorbic acid', 'vitamin c'], 'mg'],
  ['vitaminD', ['vitamin d (d2 + d3)', 'vitamin d'], 'µg'],
  ['vitaminE', ['vitamin e (alpha-tocopherol)', 'vitamin e'], 'mg'],
  ['vitaminK', ['vitamin k (phylloquinone)', 'vitamin k'], 'µg'],
  ['choline', ['choline, total'], 'mg'],
  ['iron', ['iron, fe'], 'mg'],
  ['calcium', ['calcium, ca'], 'mg'],
  ['magnesium', ['magnesium, mg'], 'mg'],
  ['zinc', ['zinc, zn'], 'mg'],
  ['potassium', ['potassium, k'], 'mg'],
  ['phosphorus', ['phosphorus, p'], 'mg'],
  ['copper', ['copper, cu'], 'mg'],
  ['manganese', ['manganese, mn'], 'mg'],
  ['selenium', ['selenium, se'], 'µg'],
  ['iodine', ['iodine, i'], 'µg'],
  ['omega6', ['18:2 undifferentiated', '18:2 n-6', 'linoleic'], 'g'],
  ['ALA', ['18:3 n-3 c,c,c (ala)', '18:3 n-3'], 'g'],
  ['EPA', ['20:5 n-3 (epa)', '20:5 n-3'], 'g'],
  ['DHA', ['22:6 n-3 (dha)', '22:6 n-3'], 'g'],
]

const DPA_NAMES = ['22:5 n-3 (dpa)', '22:5 n-3']

export function emptyNutrientSet(fill = null) {
  return Object.fromEntries(NUTRIENTS.map((n) => [n.key, fill]))
}

export function normalizeNutrients(per100 = {}) {
  const nutrients = emptyNutrientSet(null)
  for (const [rawKey, value] of Object.entries(per100)) {
    const key = LEGACY_NUTRIENT_ALIASES[rawKey] || rawKey
    if (key in nutrients && Number.isFinite(value) && value >= 0) nutrients[key] = value
  }
  deriveOmega3(nutrients, per100.DPA ?? null)
  return nutrients
}

export function mapFdcNutrientsToSimpleVit(foodNutrients = []) {
  const nutrients = emptyNutrientSet(null)
  const priorities = {}
  let dpa = null

  for (const item of foodNutrients) {
    const nutrient = item.nutrient || item
    const name = String(nutrient.name || item.nutrientName || '').toLowerCase()
    const unit = String(nutrient.unitName || item.unitName || '').toLowerCase()
    const rawAmount = item.amount ?? item.value
    if (rawAmount == null || rawAmount === '') continue
    const amount = Number(rawAmount)
    if (!Number.isFinite(amount) || amount < 0) continue

    if (DPA_NAMES.some((n) => name.includes(n))) {
      dpa = toSimpleVitUnit(amount, unit, 'g')
      continue
    }

    // Match nutrient forms exactly; never treat vitamin A IU or beta-carotene as RAE.
    const match = FDC_MAP.find(([, names]) => names.includes(name))
    if (!match) continue
    const [key, , targetUnit] = match
    const converted = toSimpleVitUnit(amount, unit, targetUnit)
    if (converted == null) continue
    // Prefer kcal over kJ and the first listed form over alternative forms.
    const priority = match[1].indexOf(name) + (key === 'calories' && unit !== 'kcal' ? 10 : 0)
    if (priorities[key] != null && priorities[key] <= priority) continue
    priorities[key] = priority
    nutrients[key] = converted
  }

  deriveOmega3(nutrients, dpa)
  return nutrients
}

export function scaleNutrients(nutrients, grams) {
  if (!Number.isFinite(grams) || grams < 0) throw new RangeError('Grams must be a finite non-negative number.')
  const factor = grams / 100
  const scaled = emptyNutrientSet(null)
  for (const n of NUTRIENTS) {
    const value = nutrients[n.key]
    scaled[n.key] = Number.isFinite(value) && value >= 0 ? value * factor : null
  }
  return scaled
}

export function availableNutrients(nutrients) {
  return Object.fromEntries(NUTRIENTS.map((n) => [n.key, nutrients[n.key] != null]))
}

export function mergeNutrients(primary = {}, secondary = {}) {
  const merged = emptyNutrientSet(null)
  for (const nutrient of NUTRIENTS) {
    const key = nutrient.key
    merged[key] = primary[key] != null ? primary[key] : secondary[key] != null ? secondary[key] : null
  }
  return merged
}

function deriveOmega3(nutrients, dpa = null) {
  const parts = [nutrients.ALA, nutrients.EPA, nutrients.DHA, dpa]
  if (nutrients.omega3 == null && parts.every(Number.isFinite)) {
    nutrients.omega3 = parts.reduce((sum, v) => sum + v, 0)
  }
}

export function toSimpleVitUnit(value, sourceUnit, targetUnit) {
  const normalize = (unit) => String(unit).toLowerCase().replace(/[µμ]/g, 'u').replace('mcg', 'ug')
  sourceUnit = normalize(sourceUnit)
  targetUnit = normalize(targetUnit)
  if (sourceUnit === targetUnit) return value
  if (sourceUnit === 'kj' && targetUnit === 'kcal') return value / 4.184
  const mass = { g: 1000000, mg: 1000, ug: 1 }
  if (mass[sourceUnit] && mass[targetUnit]) return value * (mass[sourceUnit] / mass[targetUnit])
  return null
}
