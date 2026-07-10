import { NUTRIENTS } from '../data/nutrients.js'

const FDC_MAP = [
  ['calories', ['energy', 'energy (atwater general factors)', 'energy (atwater specific factors'], 'kcal'],
  ['protein', ['protein'], 'g'],
  ['carbohydrates', ['carbohydrate, by difference', 'carbohydrate'], 'g'],
  ['fat', ['total lipid', 'total fat'], 'g'],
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
  ['vitaminB9', ['folate, dfe', 'folate, total', 'folic acid'], 'µg'],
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
  ['ALA', ['18:3 n-3 c,c,c (ala)', '18:3 n-3', '18:3 undifferentiated'], 'g'],
  ['EPA', ['20:5 n-3 (epa)', '20:5 n-3'], 'g'],
  ['DHA', ['22:6 n-3 (dha)', '22:6 n-3'], 'g'],
]

const DPA_NAMES = ['22:5 n-3 (dpa)', '22:5 n-3']

export function emptyNutrientSet(fill = null) {
  return Object.fromEntries(NUTRIENTS.map((n) => [n.key, fill]))
}

export function normalizeNutrients(per100 = {}) {
  const nutrients = emptyNutrientSet(null)
  for (const key of Object.keys(per100)) {
    if (key in nutrients && per100[key] != null) nutrients[key] = round(per100[key])
  }
  deriveOmega3(nutrients, per100.DPA ?? null)
  return nutrients
}

export function mapFdcNutrientsToSimpleVit(foodNutrients = []) {
  const nutrients = emptyNutrientSet(null)
  let dpa = null

  for (const item of foodNutrients) {
    const nutrient = item.nutrient || item
    const name = String(nutrient.name || '').toLowerCase()
    const unit = String(nutrient.unitName || item.unitName || '').toLowerCase()
    const amount = Number(item.amount ?? item.value)
    if (!Number.isFinite(amount)) continue

    if (DPA_NAMES.some((n) => name.includes(n))) {
      dpa = (dpa || 0) + toSimpleVitUnit(amount, unit, 'g')
      continue
    }

    const match = FDC_MAP.find(([, names]) => names.some((n) => name.includes(n)))
    if (!match) continue
    const [key, , targetUnit] = match
    nutrients[key] = round(toSimpleVitUnit(amount, unit, targetUnit))
  }

  deriveOmega3(nutrients, dpa)
  return nutrients
}

export function scaleNutrients(nutrients, grams) {
  const factor = grams / 100
  const scaled = emptyNutrientSet(null)
  for (const n of NUTRIENTS) {
    const value = nutrients[n.key]
    scaled[n.key] = value == null ? null : round(value * factor)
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
  const parts = [nutrients.ALA, nutrients.EPA, nutrients.DHA, dpa].filter((v) => v != null && Number.isFinite(v))
  if (parts.length) nutrients.omega3 = round(parts.reduce((sum, v) => sum + v, 0))
}

function toSimpleVitUnit(value, sourceUnit, targetUnit) {
  if (sourceUnit === targetUnit.toLowerCase()) return value
  if (sourceUnit === 'kj' && targetUnit === 'kcal') return value / 4.184
  if (sourceUnit === 'mg' && targetUnit === 'g') return value / 1000
  if (sourceUnit === 'g' && targetUnit === 'mg') return value * 1000
  if (sourceUnit === 'µg' && targetUnit === 'mg') return value / 1000
  if (sourceUnit === 'ug' && targetUnit === 'mg') return value / 1000
  if (sourceUnit === 'mg' && targetUnit === 'µg') return value * 1000
  return value
}

function round(value) {
  return Math.round(value * 100) / 100
}
