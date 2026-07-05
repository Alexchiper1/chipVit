const WORD_NUMBERS = {
  a: 1,
  an: 1,
  one: 1,
  two: 2,
  three: 3,
  four: 4,
  five: 5,
  six: 6,
  half: 0.5,
}

const DEFAULT_GRAMS = {
  meat: 150,
  fish: 150,
  seafood: 150,
  poultry: 150,
  rice: 150,
  pasta: 150,
  potato: 150,
  vegetable: 80,
  fruit: 100,
  nuts: 30,
  seeds: 30,
  dairy: 250,
  drink: 250,
  egg: 50,
  grain: 80,
  bread: 60,
  legume: 150,
  oil: 14,
}

const UNIT_GRAMS = {
  g: 1,
  gram: 1,
  grams: 1,
  kg: 1000,
  ml: 1,
  l: 1000,
  cup: 240,
  cups: 240,
  tbsp: 14,
  tsp: 5,
  piece: 100,
  pieces: 100,
  slice: 30,
  slices: 30,
  fillet: 150,
  serving: 100,
  servings: 100,
  bowl: 250,
  can: 120,
  egg: 50,
  eggs: 50,
  medium: 100,
  handful: 30,
}

const JOINERS = /\b(?:and|with|plus|alongside|,|\+)\b/gi
const QUANTITY_RE = /(^|\s)(\d+(?:\.\d+)?|half|one|two|three|four|five|six|a|an)\s*(kg|g|grams?|ml|l|cups?|tbsp|tsp|pieces?|slices?|fillets?|servings?|bowls?|cans?|eggs?|medium|handful)?\b/gi

export function parseFoodInput(input) {
  return input
    .replace(JOINERS, ',')
    .split(/[,\n]/)
    .map((raw) => parseFoodFragment(raw))
    .filter(Boolean)
}

export function inferDefaultGrams(food = {}, text = '') {
  const tags = food.tags || []
  const haystack = `${food.name || ''} ${text}`.toLowerCase()
  if (tags.includes('meat')) return DEFAULT_GRAMS.meat
  if (tags.includes('fish')) return DEFAULT_GRAMS.fish
  if (tags.includes('shellfish')) return DEFAULT_GRAMS.seafood
  if (tags.includes('poultry')) return DEFAULT_GRAMS.poultry
  if (tags.includes('egg')) return DEFAULT_GRAMS.egg
  if (tags.includes('nuts')) return DEFAULT_GRAMS.nuts
  if (tags.includes('seeds')) return DEFAULT_GRAMS.seeds
  if (tags.includes('dairy')) return DEFAULT_GRAMS.dairy
  if (tags.includes('drink')) return DEFAULT_GRAMS.drink
  if (tags.includes('fruit')) return DEFAULT_GRAMS.fruit
  if (tags.includes('vegetable')) return DEFAULT_GRAMS.vegetable
  if (tags.includes('legume') || tags.includes('soy')) return DEFAULT_GRAMS.legume
  if (tags.includes('oil')) return DEFAULT_GRAMS.oil
  if (haystack.match(/rice|pasta|potato|noodle|couscous|bulgur|barley/)) return DEFAULT_GRAMS.rice
  if (haystack.match(/bread|sandwich|tortilla/)) return DEFAULT_GRAMS.bread
  if (haystack.match(/oat|cereal|quinoa/)) return DEFAULT_GRAMS.grain
  return 100
}

function parseFoodFragment(raw) {
  let text = raw.toLowerCase().trim()
  if (!text) return null
  text = text.replace(/\bof\b/g, ' ').replace(/\s+/g, ' ')

  const quantity = extractQuantity(text)
  QUANTITY_RE.lastIndex = 0
  const query = text
    .replace(QUANTITY_RE, ' ')
    .trim()

  return {
    original: raw.trim(),
    query: cleanupQuery(query || unitFoodQuery(quantity) || text),
    grams: quantity?.grams ?? null,
    quantity,
  }
}

function extractQuantity(text) {
  QUANTITY_RE.lastIndex = 0
  const match = [...text.matchAll(QUANTITY_RE)][0]
  if (!match) return null
  const amount = WORD_NUMBERS[match[2]] ?? Number(match[2])
  const implicitServing = !match[3]
  const unit = match[3] || 'serving'
  const normalizedUnit = unit.replace(/fillets/, 'fillet')
  const grams = amount * (UNIT_GRAMS[normalizedUnit] || UNIT_GRAMS.serving)
  return { amount, unit: normalizedUnit, grams, implicitServing }
}

function cleanupQuery(query) {
  return query
    .replace(/\b(cooked|raw|grilled|roasted|boiled|fresh)\b/g, ' ')
    .replace(/\s+/g, ' ')
    .trim()
}

function unitFoodQuery(quantity) {
  if (!quantity) return ''
  if (quantity.unit === 'egg' || quantity.unit === 'eggs') return 'eggs'
  return ''
}
