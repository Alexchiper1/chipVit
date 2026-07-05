// Master list of tracked nutrients with display metadata.
// `key` is used throughout food data + calculations.
export const NUTRIENTS = [
  { key: 'calories', label: 'Calories', short: 'Cal', unit: 'kcal', group: 'macro', icon: '🔥' },
  { key: 'protein', label: 'Protein', short: 'Protein', unit: 'g', group: 'macro', icon: '💪' },
  { key: 'carbs', label: 'Carbs', short: 'Carbs', unit: 'g', group: 'macro', icon: '🌾' },
  { key: 'netCarbs', label: 'Net Carbs', short: 'Net Carbs', unit: 'g', group: 'macro', icon: '🍞' },
  { key: 'fat', label: 'Fat', short: 'Fat', unit: 'g', group: 'macro', icon: '🥑' },
  { key: 'saturatedFat', label: 'Saturated Fat', short: 'Sat Fat', unit: 'g', group: 'macro', icon: '🧈' },
  { key: 'monoFat', label: 'Monounsaturated Fat', short: 'Mono Fat', unit: 'g', group: 'macro', icon: '🫒' },
  { key: 'polyFat', label: 'Polyunsaturated Fat', short: 'Poly Fat', unit: 'g', group: 'macro', icon: '🌰' },
  { key: 'transFat', label: 'Trans Fat', short: 'Trans Fat', unit: 'g', group: 'macro', icon: '⚠️' },
  { key: 'omega3', label: 'Omega-3', short: 'Omega-3', unit: 'g', group: 'macro', icon: '🐟' },
  { key: 'omega6', label: 'Omega-6', short: 'Omega-6', unit: 'g', group: 'macro', icon: '🌻' },
  { key: 'fibre', label: 'Fibre', short: 'Fibre', unit: 'g', group: 'macro', icon: '🌿' },
  { key: 'sugar', label: 'Sugar', short: 'Sugar', unit: 'g', group: 'macro', icon: '🍬' },
  { key: 'addedSugar', label: 'Added Sugar', short: 'Added Sugar', unit: 'g', group: 'macro', icon: '🍭' },
  { key: 'cholesterol', label: 'Cholesterol', short: 'Cholesterol', unit: 'mg', group: 'macro', icon: '🫀' },
  { key: 'sodium', label: 'Sodium', short: 'Sodium', unit: 'mg', group: 'macro', icon: '🧂' },

  { key: 'vitA', label: 'Vitamin A', short: 'Vit A', unit: 'µg', group: 'vitamin', icon: '🥕' },
  { key: 'vitB1', label: 'Vitamin B1', short: 'B1', unit: 'mg', group: 'vitamin', icon: '🌾' },
  { key: 'vitB2', label: 'Vitamin B2', short: 'B2', unit: 'mg', group: 'vitamin', icon: '🥛' },
  { key: 'vitB3', label: 'Vitamin B3', short: 'B3', unit: 'mg', group: 'vitamin', icon: '🍗' },
  { key: 'vitB5', label: 'Vitamin B5', short: 'B5', unit: 'mg', group: 'vitamin', icon: '🥚' },
  { key: 'vitB6', label: 'Vitamin B6', short: 'B6', unit: 'mg', group: 'vitamin', icon: '🍌' },
  { key: 'vitB7', label: 'Vitamin B7', short: 'B7', unit: 'µg', group: 'vitamin', icon: '🥜' },
  { key: 'vitB9', label: 'Folate (B9)', short: 'B9', unit: 'µg', group: 'vitamin', icon: '🥬' },
  { key: 'vitB12', label: 'Vitamin B12', short: 'B12', unit: 'µg', group: 'vitamin', icon: '🐟' },
  { key: 'vitC', label: 'Vitamin C', short: 'Vit C', unit: 'mg', group: 'vitamin', icon: '🍊' },
  { key: 'vitD', label: 'Vitamin D', short: 'Vit D', unit: 'µg', group: 'vitamin', icon: '☀️' },
  { key: 'vitD1', label: 'Vitamin D1', short: 'D1', unit: 'µg', group: 'vitamin', icon: '☀️' },
  { key: 'vitD2', label: 'Vitamin D2', short: 'D2', unit: 'µg', group: 'vitamin', icon: '🍄' },
  { key: 'vitD3', label: 'Vitamin D3', short: 'D3', unit: 'µg', group: 'vitamin', icon: '☀️' },
  { key: 'vitE', label: 'Vitamin E', short: 'Vit E', unit: 'mg', group: 'vitamin', icon: '🌻' },
  { key: 'vitF', label: 'Vitamin F (Essential Fats)', short: 'Vit F', unit: 'g', group: 'vitamin', icon: '🌰' },
  { key: 'vitG', label: 'Vitamin G (B2)', short: 'Vit G', unit: 'mg', group: 'vitamin', icon: '🥛' },
  { key: 'vitK', label: 'Vitamin K', short: 'Vit K', unit: 'µg', group: 'vitamin', icon: '🥦' },
  { key: 'vitK1', label: 'Vitamin K1', short: 'K1', unit: 'µg', group: 'vitamin', icon: '🥬' },
  { key: 'vitK2', label: 'Vitamin K2', short: 'K2', unit: 'µg', group: 'vitamin', icon: '🧀' },
  { key: 'choline', label: 'Choline', short: 'Choline', unit: 'mg', group: 'vitamin', icon: '🥚' },

  { key: 'iron', label: 'Iron', short: 'Iron', unit: 'mg', group: 'mineral', icon: '🩸' },
  { key: 'calcium', label: 'Calcium', short: 'Calcium', unit: 'mg', group: 'mineral', icon: '🦴' },
  { key: 'magnesium', label: 'Magnesium', short: 'Magnesium', unit: 'mg', group: 'mineral', icon: '🧲' },
  { key: 'zinc', label: 'Zinc', short: 'Zinc', unit: 'mg', group: 'mineral', icon: '⚙️' },
  { key: 'potassium', label: 'Potassium', short: 'Potassium', unit: 'mg', group: 'mineral', icon: '🍠' },
  { key: 'phosphorus', label: 'Phosphorus', short: 'Phos', unit: 'mg', group: 'mineral', icon: '🦷' },
  { key: 'selenium', label: 'Selenium', short: 'Selenium', unit: 'µg', group: 'mineral', icon: '🌰' },
  { key: 'copper', label: 'Copper', short: 'Copper', unit: 'mg', group: 'mineral', icon: '🔶' },
  { key: 'manganese', label: 'Manganese', short: 'Manganese', unit: 'mg', group: 'mineral', icon: '🪨' },
  { key: 'iodine', label: 'Iodine', short: 'Iodine', unit: 'µg', group: 'mineral', icon: '🌊' },
  { key: 'chromium', label: 'Chromium', short: 'Chromium', unit: 'µg', group: 'mineral', icon: '✨' },
  { key: 'molybdenum', label: 'Molybdenum', short: 'Molyb', unit: 'µg', group: 'mineral', icon: '🔬' },
  { key: 'chloride', label: 'Chloride', short: 'Chloride', unit: 'mg', group: 'mineral', icon: '🧂' },
  { key: 'fluoride', label: 'Fluoride', short: 'Fluoride', unit: 'mg', group: 'mineral', icon: '🦷' },

  { key: 'caffeine', label: 'Caffeine', short: 'Caffeine', unit: 'mg', group: 'other', icon: '☕' },
  { key: 'alcohol', label: 'Alcohol', short: 'Alcohol', unit: 'g', group: 'other', icon: '🍷' },
]

export const NUTRIENT_MAP = Object.fromEntries(NUTRIENTS.map((n) => [n.key, n]))

export const VITAMINS = NUTRIENTS.filter((n) => n.group === 'vitamin')
export const MINERALS = NUTRIENTS.filter((n) => n.group === 'mineral')
export const MACROS = NUTRIENTS.filter((n) => n.group === 'macro')
export const OTHER_NUTRIENTS = NUTRIENTS.filter((n) => n.group === 'other')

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
