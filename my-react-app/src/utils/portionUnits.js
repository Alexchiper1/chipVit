const COMMON_UNITS = [
  { key: 'g', label: 'grams', short: 'g' },
  { key: 'kg', label: 'kilograms', short: 'kg' },
  { key: 'oz', label: 'ounces', short: 'oz' },
  { key: 'lb', label: 'pounds', short: 'lb' },
  { key: 'serving', label: 'servings', short: 'serving' },
  { key: 'piece', label: 'pieces', short: 'piece' },
  { key: 'cup', label: 'cups', short: 'cup' },
  { key: 'bowl', label: 'bowls', short: 'bowl' },
  { key: 'slice', label: 'slices', short: 'slice' },
  { key: 'tbsp', label: 'tablespoons', short: 'tbsp' },
  { key: 'tsp', label: 'teaspoons', short: 'tsp' },
  { key: 'ml', label: 'millilitres', short: 'ml' },
  { key: 'l', label: 'litres', short: 'l' },
]

const UNIT_ALIASES = {
  gram: 'g',
  grams: 'g',
  kilogram: 'kg',
  kilograms: 'kg',
  ounce: 'oz',
  ounces: 'oz',
  pound: 'lb',
  pounds: 'lb',
  servings: 'serving',
  pieces: 'piece',
  cups: 'cup',
  bowls: 'bowl',
  slices: 'slice',
  tablespoon: 'tbsp',
  tablespoons: 'tbsp',
  teaspoon: 'tsp',
  teaspoons: 'tsp',
  fillet: 'piece',
  fillets: 'piece',
  can: 'serving',
  cans: 'serving',
  egg: 'piece',
  eggs: 'piece',
  medium: 'piece',
  handful: 'serving',
}

export function portionUnitOptions() {
  return COMMON_UNITS
}

export function normalisePortionUnit(unit = 'g') {
  const value = String(unit || 'g').toLowerCase()
  return UNIT_ALIASES[value] || value
}

export function gramsFromPortion(amount, unit, food = {}) {
  const quantity = Math.max(0.01, Number(amount) || 1)
  return quantity * gramsPerUnit(normalisePortionUnit(unit), food)
}

export function describePortion(amount, unit, grams) {
  const normalizedUnit = normalisePortionUnit(unit)
  const roundedAmount = roundDisplay(amount)
  if (normalizedUnit === 'g') return `${Math.round(grams)} g`
  if (normalizedUnit === 'kg') return `${roundedAmount} kg (${Math.round(grams)} g)`
  if (normalizedUnit === 'ml') return `${Math.round(amount)} ml (${Math.round(grams)} g)`
  if (normalizedUnit === 'l') return `${roundedAmount} l (${Math.round(grams)} g)`
  return `${roundedAmount} ${unitLabel(normalizedUnit, amount)} (${Math.round(grams)} g)`
}

export function unitLabel(unit, amount = 2) {
  const option = COMMON_UNITS.find((item) => item.key === normalisePortionUnit(unit))
  if (!option) return unit
  if (Number(amount) === 1) return option.short
  return option.label
}

export function defaultPortionMeasure(grams, parsedQuantity = null) {
  if (parsedQuantity?.amount) {
    return {
      amount: roundDisplay(parsedQuantity.amount),
      unit: normalisePortionUnit(parsedQuantity.unit || 'serving'),
    }
  }
  return { amount: Math.round(grams), unit: 'g' }
}

function gramsPerUnit(unit, food = {}) {
  const tags = food.tags || []
  const name = String(food.name || '').toLowerCase()
  const defaultGrams = Number(food.defaultGrams || food.servingGrams || 100) || 100

  if (unit === 'g') return 1
  if (unit === 'kg') return 1000
  if (unit === 'oz') return 28.3495
  if (unit === 'lb') return 453.592
  if (unit === 'ml') return 1
  if (unit === 'l') return 1000
  if (unit === 'serving') return defaultGrams
  if (unit === 'piece') return pieceGrams(food, defaultGrams)
  if (unit === 'cup') return cupGrams(food, tags, name)
  if (unit === 'bowl') return bowlGrams(food, tags, name)
  if (unit === 'slice') return sliceGrams(food, tags, name)
  if (unit === 'tbsp') return tags.includes('oil') || name.includes('oil') ? 14 : 15
  if (unit === 'tsp') return tags.includes('oil') || name.includes('oil') ? 4.5 : 5
  return defaultGrams
}

function cupGrams(food, tags, name) {
  if (tags.includes('drink') || tags.includes('dairy') || name.includes('juice') || name.includes('milk')) return 240
  if (tags.includes('meat') || tags.includes('poultry') || tags.includes('fish')) return 140
  if (tags.includes('vegetable')) return name.match(/spinach|lettuce|salad|kale|rocket/) ? 30 : 90
  if (tags.includes('fruit')) return 150
  if (tags.includes('grain') || name.match(/rice|pasta|noodle|quinoa|couscous/)) return 150
  if (tags.includes('legume') || tags.includes('soy')) return 170
  if (tags.includes('nuts') || tags.includes('seeds')) return 120
  return Number(food.defaultGrams) || 100
}

function bowlGrams(food, tags, name) {
  if (name.includes('soup')) return 300
  if (name.includes('salad') || tags.includes('vegetable')) return 180
  if (tags.includes('grain') || tags.includes('legume') || name.match(/rice|pasta|noodle/)) return 250
  return Number(food.defaultGrams) || 250
}

function pieceGrams(food, defaultGrams) {
  const name = String(food.name || '').toLowerCase()
  if (name.includes('egg')) return 50
  if (name.includes('slice')) return 30
  if (name.includes('banana')) return 118
  if (name.includes('orange')) return 130
  if (name.includes('apple')) return 180
  if (name.includes('kiwi')) return 75
  if (name.includes('steak')) return defaultGrams || 150
  return defaultGrams
}

function sliceGrams(_food, tags, name) {
  if (name.includes('bread')) return 30
  if (tags.includes('dairy') || name.includes('cheese')) return 20
  if (tags.includes('meat') || tags.includes('poultry')) return 30
  return 30
}

function roundDisplay(value) {
  const number = Number(value) || 0
  return Math.round(number * 100) / 100
}
