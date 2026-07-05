// Master list of tracked nutrients with display metadata.
// `key` is used throughout food data + calculations.
export const NUTRIENTS = [
  { key: 'calories', label: 'Calories', short: 'Cal', unit: 'kcal', group: 'macro', icon: '🔥' },
  { key: 'protein', label: 'Protein', short: 'Protein', unit: 'g', group: 'macro', icon: '💪' },
  { key: 'carbs', label: 'Carbs', short: 'Carbs', unit: 'g', group: 'macro', icon: '🌾' },
  { key: 'fat', label: 'Fat', short: 'Fat', unit: 'g', group: 'macro', icon: '🥑' },
  { key: 'fibre', label: 'Fibre', short: 'Fibre', unit: 'g', group: 'macro', icon: '🌿' },
  { key: 'sugar', label: 'Sugar', short: 'Sugar', unit: 'g', group: 'macro', icon: '🍬' },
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
  { key: 'vitE', label: 'Vitamin E', short: 'Vit E', unit: 'mg', group: 'vitamin', icon: '🌻' },
  { key: 'vitK', label: 'Vitamin K', short: 'Vit K', unit: 'µg', group: 'vitamin', icon: '🥦' },

  { key: 'iron', label: 'Iron', short: 'Iron', unit: 'mg', group: 'mineral', icon: '🩸' },
  { key: 'calcium', label: 'Calcium', short: 'Calcium', unit: 'mg', group: 'mineral', icon: '🦴' },
  { key: 'magnesium', label: 'Magnesium', short: 'Magnesium', unit: 'mg', group: 'mineral', icon: '🧲' },
  { key: 'zinc', label: 'Zinc', short: 'Zinc', unit: 'mg', group: 'mineral', icon: '⚙️' },
  { key: 'potassium', label: 'Potassium', short: 'Potassium', unit: 'mg', group: 'mineral', icon: '🍠' },
]

export const NUTRIENT_MAP = Object.fromEntries(NUTRIENTS.map((n) => [n.key, n]))

export const VITAMINS = NUTRIENTS.filter((n) => n.group === 'vitamin')
export const MINERALS = NUTRIENTS.filter((n) => n.group === 'mineral')
export const MACROS = NUTRIENTS.filter((n) => n.group === 'macro')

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
