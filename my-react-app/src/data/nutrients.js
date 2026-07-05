// Master list of tracked nutrients with display metadata.
// `key` is the canonical SimpleVit field used by USDA mapping, local fallback data, totals, and recommendations.
export const NUTRIENTS = [
  { key: 'calories', label: 'Calories', short: 'Cal', unit: 'kcal', group: 'macro', icon: '🔥' },
  { key: 'protein', label: 'Protein', short: 'Protein', unit: 'g', group: 'macro', icon: '💪' },
  { key: 'carbohydrates', label: 'Carbohydrates', short: 'Carbs', unit: 'g', group: 'macro', icon: '🌾' },
  { key: 'fat', label: 'Fat', short: 'Fat', unit: 'g', group: 'macro', icon: '🥑' },
  { key: 'saturatedFat', label: 'Saturated Fat', short: 'Sat Fat', unit: 'g', group: 'macro', icon: '🧈' },
  { key: 'monounsaturatedFat', label: 'Monounsaturated Fat', short: 'Mono Fat', unit: 'g', group: 'macro', icon: '🫒' },
  { key: 'polyunsaturatedFat', label: 'Polyunsaturated Fat', short: 'Poly Fat', unit: 'g', group: 'macro', icon: '🌰' },
  { key: 'transFat', label: 'Trans Fat', short: 'Trans Fat', unit: 'g', group: 'macro', icon: '⚠️' },
  { key: 'fibre', label: 'Fibre', short: 'Fibre', unit: 'g', group: 'macro', icon: '🌿' },
  { key: 'sugar', label: 'Sugar', short: 'Sugar', unit: 'g', group: 'macro', icon: '🍬' },
  { key: 'sodium', label: 'Sodium', short: 'Sodium', unit: 'mg', group: 'macro', icon: '🧂' },
  { key: 'cholesterol', label: 'Cholesterol', short: 'Cholesterol', unit: 'mg', group: 'macro', icon: '🫀' },

  { key: 'vitaminA', label: 'Vitamin A', short: 'Vit A', unit: 'µg', group: 'vitamin', icon: '🥕' },
  { key: 'vitaminB1', label: 'Vitamin B1 (Thiamin)', short: 'B1', unit: 'mg', group: 'vitamin', icon: '🌾' },
  { key: 'vitaminB2', label: 'Vitamin B2 (Riboflavin)', short: 'B2', unit: 'mg', group: 'vitamin', icon: '🥛' },
  { key: 'vitaminB3', label: 'Vitamin B3 (Niacin)', short: 'B3', unit: 'mg', group: 'vitamin', icon: '🍗' },
  { key: 'vitaminB5', label: 'Vitamin B5', short: 'B5', unit: 'mg', group: 'vitamin', icon: '🥚' },
  { key: 'vitaminB6', label: 'Vitamin B6', short: 'B6', unit: 'mg', group: 'vitamin', icon: '🍌' },
  { key: 'vitaminB7', label: 'Vitamin B7 (Biotin)', short: 'B7', unit: 'µg', group: 'vitamin', icon: '🥜' },
  { key: 'vitaminB9', label: 'Vitamin B9 (Folate)', short: 'B9', unit: 'µg', group: 'vitamin', icon: '🥬' },
  { key: 'vitaminB12', label: 'Vitamin B12', short: 'B12', unit: 'µg', group: 'vitamin', icon: '🐟' },
  { key: 'vitaminC', label: 'Vitamin C', short: 'Vit C', unit: 'mg', group: 'vitamin', icon: '🍊' },
  { key: 'vitaminD', label: 'Vitamin D', short: 'Vit D', unit: 'µg', group: 'vitamin', icon: '☀️' },
  { key: 'vitaminE', label: 'Vitamin E', short: 'Vit E', unit: 'mg', group: 'vitamin', icon: '🌻' },
  { key: 'vitaminK', label: 'Vitamin K', short: 'Vit K', unit: 'µg', group: 'vitamin', icon: '🥦' },
  { key: 'choline', label: 'Choline', short: 'Choline', unit: 'mg', group: 'vitamin', icon: '🥚' },

  { key: 'iron', label: 'Iron', short: 'Iron', unit: 'mg', group: 'mineral', icon: '🩸' },
  { key: 'calcium', label: 'Calcium', short: 'Calcium', unit: 'mg', group: 'mineral', icon: '🦴' },
  { key: 'magnesium', label: 'Magnesium', short: 'Magnesium', unit: 'mg', group: 'mineral', icon: '🧲' },
  { key: 'zinc', label: 'Zinc', short: 'Zinc', unit: 'mg', group: 'mineral', icon: '⚙️' },
  { key: 'potassium', label: 'Potassium', short: 'Potassium', unit: 'mg', group: 'mineral', icon: '🍠' },
  { key: 'phosphorus', label: 'Phosphorus', short: 'Phos', unit: 'mg', group: 'mineral', icon: '🦷' },
  { key: 'copper', label: 'Copper', short: 'Copper', unit: 'mg', group: 'mineral', icon: '🔶' },
  { key: 'manganese', label: 'Manganese', short: 'Manganese', unit: 'mg', group: 'mineral', icon: '🪨' },
  { key: 'selenium', label: 'Selenium', short: 'Selenium', unit: 'µg', group: 'mineral', icon: '🌰' },
  { key: 'iodine', label: 'Iodine', short: 'Iodine', unit: 'µg', group: 'mineral', icon: '🌊' },

  { key: 'omega3', label: 'Omega-3', short: 'Omega-3', unit: 'g', group: 'fattyAcid', icon: '🐟' },
  { key: 'omega6', label: 'Omega-6', short: 'Omega-6', unit: 'g', group: 'fattyAcid', icon: '🌻' },
  { key: 'EPA', label: 'EPA', short: 'EPA', unit: 'g', group: 'fattyAcid', icon: '🐟' },
  { key: 'DHA', label: 'DHA', short: 'DHA', unit: 'g', group: 'fattyAcid', icon: '🐟' },
  { key: 'ALA', label: 'ALA', short: 'ALA', unit: 'g', group: 'fattyAcid', icon: '🌱' },
]

export const NUTRIENT_MAP = Object.fromEntries(NUTRIENTS.map((n) => [n.key, n]))

export const VITAMINS = NUTRIENTS.filter((n) => n.group === 'vitamin')
export const MINERALS = NUTRIENTS.filter((n) => n.group === 'mineral')
export const MACROS = NUTRIENTS.filter((n) => n.group === 'macro')
export const FATTY_ACIDS = NUTRIENTS.filter((n) => n.group === 'fattyAcid')
export const OTHER_NUTRIENTS = FATTY_ACIDS

export const LEGACY_NUTRIENT_ALIASES = {
  carbs: 'carbohydrates',
  monoFat: 'monounsaturatedFat',
  polyFat: 'polyunsaturatedFat',
  vitA: 'vitaminA',
  vitB1: 'vitaminB1',
  vitB2: 'vitaminB2',
  vitB3: 'vitaminB3',
  vitB5: 'vitaminB5',
  vitB6: 'vitaminB6',
  vitB7: 'vitaminB7',
  vitB9: 'vitaminB9',
  vitB12: 'vitaminB12',
  vitC: 'vitaminC',
  vitD: 'vitaminD',
  vitE: 'vitaminE',
  vitK: 'vitaminK',
}

// Empty nutrient totals object
export function emptyTotals() {
  return Object.fromEntries(NUTRIENTS.map((n) => [n.key, 0]))
}

export function formatAmount(key, value) {
  const n = NUTRIENT_MAP[key]
  if (!n) return value
  const v = value >= 100 ? Math.round(value) : Math.round(value * 10) / 10
  return `${v.toLocaleString()}${n.unit === 'kcal' ? '' : ''}`
}
