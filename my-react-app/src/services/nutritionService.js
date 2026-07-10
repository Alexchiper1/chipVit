import { searchFallbackFoods } from '../data/foodDatabase.js'
import { parseFoodInput, inferDefaultGrams } from '../utils/foodParser.js'
import { availableNutrients, mapFdcNutrientsToSimpleVit, mergeNutrients, normalizeNutrients, scaleNutrients } from '../utils/nutrientMapper.js'
import { mapOpenFoodFactsNutrients } from '../utils/openFoodFacts.js'
import { defaultPortionMeasure, describePortion } from '../utils/portionUnits.js'

const API_BASE = 'https://api.nal.usda.gov/fdc/v1'
const CACHE_KEY = 'simplevit_fdc_cache_v1'
const BARCODE_CACHE_KEY = 'simplevit_barcode_cache_v1'
const CUSTOM_BARCODE_KEY = 'simplevit_custom_barcode_products_v1'
const OPEN_FOOD_FACTS_API = 'https://world.openfoodfacts.org/api/v2/product'

export async function parseAndAnalyzeMeal(input) {
  const parsed = parseFoodInput(input)
  const items = []
  for (const part of parsed) {
    const item = await getBestFoodMatch(part.query, part)
    if (item) items.push(item)
  }
  return items
}

export async function analyzeBarcode(rawBarcode) {
  const barcode = String(rawBarcode || '').replace(/\D/g, '')
  if (!/^\d{8,14}$/.test(barcode)) throw new Error('Enter a valid 8 to 14 digit barcode.')

  const customProduct = getNamedCache(CUSTOM_BARCODE_KEY, barcode)
  if (customProduct) return hydrateCachedBarcodeItem(customProduct)

  const cached = getNamedCache(BARCODE_CACHE_KEY, barcode)
  if (cached) return hydrateCachedBarcodeItem(cached)

  const fields = [
    'code', 'product_name', 'generic_name', 'brands', 'serving_size', 'serving_quantity',
    'product_quantity', 'image_front_small_url', 'nutriments', 'ingredients_text',
    'allergens_tags', 'categories_tags',
  ].join(',')
  const response = await fetch(`${OPEN_FOOD_FACTS_API}/${encodeURIComponent(barcode)}.json?fields=${fields}`)
  if (!response.ok) throw new Error(`Product lookup failed (${response.status}). Try again or enter the food manually.`)
  const payload = await response.json()
  if (payload.status !== 1 || !payload.product) throw new Error('Product not found. You can still enter its name and serving size manually.')

  const product = payload.product
  const name = product.product_name || product.generic_name || `Product ${barcode}`
  const brand = product.brands ? String(product.brands).split(',')[0].trim() : ''
  const grams = positiveNumber(product.serving_quantity) || positiveNumber(product.product_quantity) || 100
  const tags = inferTags([
    name,
    product.generic_name,
    product.ingredients_text,
    ...(product.allergens_tags || []),
    ...(product.categories_tags || []),
  ].filter(Boolean).join(' '))
  const nutrientsPer100g = normalizeNutrients(mapOpenFoodFactsNutrients(product.nutriments || {}))
  const nutrients = scaleNutrients(nutrientsPer100g, grams)
  const measure = { amount: 1, unit: 'serving' }
  const item = {
    id: `barcode_${barcode}_${Math.random().toString(36).slice(2, 7)}`,
    foodId: `barcode_${barcode}`,
    barcode,
    name: brand && !name.toLowerCase().includes(brand.toLowerCase()) ? `${brand} ${name}` : name,
    brand,
    imageUrl: product.image_front_small_url || '',
    ingredients: product.ingredients_text || '',
    emoji: emojiFor(tags),
    tags,
    grams: Math.round(grams),
    measureAmount: measure.amount,
    measureUnit: measure.unit,
    servingGrams: Math.round(grams),
    portion: product.serving_size || `${Math.round(grams)} g`,
    nutrientsPer100g,
    nutrients,
    availableNutrients: availableNutrients(nutrients),
    source: 'Open Food Facts',
    confidenceLabel: 'Exact barcode',
    sourceLabel: 'Packaged-product data from Open Food Facts. Values depend on the product label and may be incomplete.',
  }
  setNamedCache(BARCODE_CACHE_KEY, barcode, item)
  return item
}

export function createManualBarcodeProduct(rawBarcode, form = {}) {
  const barcode = String(rawBarcode || '').replace(/\D/g, '')
  if (barcode && !/^\d{8,14}$/.test(barcode)) throw new Error('Enter a valid 8 to 14 digit barcode.')

  const name = String(form.name || '').trim()
  if (!name) throw new Error('Add the product name.')

  const servingGrams = positiveNumber(form.servingGrams) || 100
  const perServing = normalizeNutrients({
    calories: positiveNumber(form.calories),
    protein: positiveNumber(form.protein),
    carbohydrates: positiveNumber(form.carbohydrates),
    fat: positiveNumber(form.fat),
    saturatedFat: positiveNumber(form.saturatedFat),
    fibre: positiveNumber(form.fibre),
    sugar: positiveNumber(form.sugar),
    sodium: positiveNumber(form.sodium),
    vitaminA: positiveNumber(form.vitaminA),
    vitaminB1: positiveNumber(form.vitaminB1),
    vitaminB2: positiveNumber(form.vitaminB2),
    vitaminB3: positiveNumber(form.vitaminB3),
    vitaminB5: positiveNumber(form.vitaminB5),
    vitaminB6: positiveNumber(form.vitaminB6),
    vitaminB9: positiveNumber(form.vitaminB9),
    vitaminB12: positiveNumber(form.vitaminB12),
    vitaminC: positiveNumber(form.vitaminC),
    vitaminD: positiveNumber(form.vitaminD),
    vitaminE: positiveNumber(form.vitaminE),
    vitaminK: positiveNumber(form.vitaminK),
    iron: positiveNumber(form.iron),
    calcium: positiveNumber(form.calcium),
    magnesium: positiveNumber(form.magnesium),
    zinc: positiveNumber(form.zinc),
    potassium: positiveNumber(form.potassium),
    phosphorus: positiveNumber(form.phosphorus),
    selenium: positiveNumber(form.selenium),
  })
  const nutrientsPer100g = normalizeNutrients(
    Object.fromEntries(Object.entries(perServing).map(([key, value]) => [
      key,
      value == null ? null : (value / servingGrams) * 100,
    ])),
  )
  const tags = inferTags(`${name} ${form.ingredients || ''}`)
  const item = {
    id: `manual_${barcode || slug(name)}_${Math.random().toString(36).slice(2, 7)}`,
    foodId: `manual_${barcode || slug(name)}`,
    barcode,
    name,
    brand: String(form.brand || '').trim(),
    ingredients: String(form.ingredients || '').trim(),
    emoji: emojiFor(tags),
    tags,
    grams: Math.round(servingGrams),
    measureAmount: 1,
    measureUnit: 'serving',
    servingGrams: Math.round(servingGrams),
    portion: `${Math.round(servingGrams)} g serving`,
    nutrientsPer100g,
    nutrients: scaleNutrients(nutrientsPer100g, servingGrams),
    availableNutrients: availableNutrients(scaleNutrients(nutrientsPer100g, servingGrams)),
    source: 'Manual product',
    confidenceLabel: 'User-created product',
    sourceLabel: 'Nutrition data entered manually from the product label.',
  }
  if (barcode) setNamedCache(CUSTOM_BARCODE_KEY, barcode, item)
  return item
}

export async function searchFood(query) {
  const key = import.meta.env.VITE_FDC_API_KEY
  if (!key) return fallbackSearch(query)

  const cacheKey = `search:${query.toLowerCase()}`
  const cached = getCache(cacheKey)
  if (Array.isArray(cached) && cached.length) return cached

  try {
    const url = `${API_BASE}/foods/search?api_key=${encodeURIComponent(key)}&query=${encodeURIComponent(query)}&pageSize=25`
    const res = await fetch(url)
    if (!res.ok) throw new Error(`USDA search failed: ${res.status}`)
    const data = await res.json()
    const foods = (data.foods || [])
      .map((food) => ({
        fdcId: food.fdcId,
        name: cleanFdcName(food.description),
        source: 'USDA FoodData Central',
        raw: food,
      }))
      .sort((a, b) => scoreSearchResult(b, query) - scoreSearchResult(a, query))
    setCache(cacheKey, foods)
    return foods.length ? foods : fallbackSearch(query)
  } catch {
    return fallbackSearch(query)
  }
}

export async function getFoodDetails(fdcId) {
  const key = import.meta.env.VITE_FDC_API_KEY
  if (!key || !fdcId) return null

  const cacheKey = `details:${fdcId}`
  const cached = getCache(cacheKey)
  if (cached && cached.nutrientsPer100g) return cached

  const url = `${API_BASE}/food/${fdcId}?api_key=${encodeURIComponent(key)}`
  const res = await fetch(url)
  if (!res.ok) throw new Error(`USDA details failed: ${res.status}`)
  const data = await res.json()
  const details = {
    fdcId,
    name: cleanFdcName(data.description),
    source: 'USDA FoodData Central',
    nutrientsPer100g: mapFdcNutrientsToSimpleVit(data.foodNutrients || []),
    tags: inferTags(data.description),
  }
  setCache(cacheKey, details)
  return details
}

export async function getBestFoodMatch(query, parsedPart = {}) {
  const matches = await searchFood(query)
  const best = selectBestMatch(matches, query)
  const fallback = pickFallbackMatch(query, best?.name)
  if (!best && !fallback) return null
  if (fallback && isSimpleWholeFoodQuery(query) && isExactFallbackMatch(fallback, query)) {
    return buildItemFromFood(fallback, parsedPart, query, buildAlternatives(query, matches, fallback))
  }
  if (!best) return buildItemFromFood(fallback, parsedPart, query, buildAlternatives(query, matches, fallback))

  if (best.fdcId && fallback && shouldUseFallbackInstead(best, matches, query)) {
    return buildItemFromFood(fallback, parsedPart, query, buildAlternatives(query, matches, fallback))
  }

  const rawFood = best.fdcId ? await safeGetDetails(best, fallback) : best
  const food = best.fdcId ? mergeFoodWithFallback(rawFood, fallback) : rawFood
  return buildItemFromFood(food, parsedPart, query, buildAlternatives(query, matches, fallback, food))
}

function buildItemFromFood(food, parsedPart = {}, query = '', alternatives = []) {
  const defaultGrams = food.defaultGrams || inferDefaultGrams(food, parsedPart.original || query)
  const grams = parsedPart.quantity?.implicitServing
    ? parsedPart.quantity.amount * defaultGrams
    : parsedPart.grams || defaultGrams
  const nutrients = scaleNutrients(food.nutrientsPer100g, grams)
  const measure = defaultPortionMeasure(grams, parsedPart.quantity)
  const foodWithServing = { ...food, defaultGrams }
  return {
    id: `${food.id || food.fdcId || slug(food.name)}_${Math.random().toString(36).slice(2, 7)}`,
    foodId: food.id || food.fdcId || slug(food.name),
    fdcId: food.fdcId,
    name: food.name,
    emoji: emojiFor(food.tags || []),
    tags: food.tags || [],
    grams: Math.round(grams),
    measureAmount: measure.amount,
    measureUnit: measure.unit,
    servingGrams: defaultGrams,
    portion: describePortion(measure.amount, measure.unit, grams),
    nutrientsPer100g: food.nutrientsPer100g,
    nutrients,
    availableNutrients: availableNutrients(nutrients),
    source: food.source || 'local-fallback',
    confidenceLabel: confidenceLabelFor(food),
    alternatives: alternatives.filter((alt) => alt.foodId !== (food.id || food.fdcId || slug(food.name))).slice(0, 5),
    sourceLabel: buildSourceLabel(foodWithServing),
  }
}

export function fallbackSearch(query) {
  return searchFallbackFoods(query).map((food) => ({
    ...food,
    source: 'local-fallback',
  }))
}

async function safeGetDetails(searchResult, fallback = null) {
  try {
    return await getFoodDetails(searchResult.fdcId)
  } catch {
    if (fallback) return fallback
    return {
      ...searchResult,
      nutrientsPer100g: mapFdcNutrientsToSimpleVit(searchResult.raw?.foodNutrients || []),
      tags: inferTags(searchResult.name),
    }
  }
}

function pickFallbackMatch(...queries) {
  for (const q of queries) {
    if (!q) continue
    const match = fallbackSearch(q)[0]
    if (match) return match
  }
  return null
}

function mergeFoodWithFallback(food, fallback) {
  if (!fallback || food.source !== 'USDA FoodData Central') return food
  return {
    ...food,
    id: fallback.id || food.id,
    tags: food.tags?.length ? [...new Set([...food.tags, ...(fallback.tags || [])])] : (fallback.tags || food.tags || []),
    defaultGrams: food.defaultGrams || fallback.defaultGrams,
    nutrientsPer100g: mergeNutrients(food.nutrientsPer100g, fallback.nutrientsPer100g),
    source: 'USDA + fallback',
  }
}

function buildSourceLabel(food) {
  if (food.source === 'USDA + fallback') {
    return 'USDA values used where available; missing nutrients are estimated from the local food database.'
  }
  if (food.source === 'USDA FoodData Central') {
    return 'Nutrition data from USDA FoodData Central where available.'
  }
  return 'Nutrition data from local fallback estimates.'
}

function scoreSearchResult(result, query) {
  const desc = String(result.raw?.description || result.name || '').toLowerCase()
  const dataType = String(result.raw?.dataType || '')
  const category = String(result.raw?.foodCategory || '').toLowerCase()
  const tokens = query.toLowerCase().split(/\s+/).filter(Boolean)
  const descTokens = desc.split(/[^a-z0-9]+/).filter(Boolean)
  let score = 0

  if (desc === query.toLowerCase()) score += 120
  if (desc.startsWith(query.toLowerCase())) score += 80
  if (desc.includes(query.toLowerCase())) score += 40
  score += tokens.filter((token) => desc.includes(token)).length * 20

  if (dataType === 'Foundation') score += 90
  else if (dataType === 'SR Legacy') score += 80
  else if (dataType === 'Survey (FNDDS)') score += 55
  else if (dataType === 'Branded') score -= 25

  if (desc.match(/\b(raw|cooked|broiled|baked|roasted|grilled)\b/)) score += 10

  const badWords = ['sauce', 'seasoning', 'marinade', 'dessert', 'cocktail', 'teriyaki', 'tartare', 'mix', 'frozen dinner']
  score -= badWords.filter((word) => desc.includes(word) || category.includes(word)).length * 35
  const extraTokens = descTokens.filter((token) => !tokens.includes(token))
  score -= extraTokens.length * 8
  if (descTokens.length > tokens.length + 3) score -= 20

  if (query.includes('orange') && category.includes('citrus')) score += 30
  if (query.includes('spinach') && category.includes('vegetable')) score += 30
  if (query.includes('salmon') && category.includes('fish')) score += 30
  if (query.includes('chicken') && category.includes('poultry')) score += 30
  if (query.includes('steak') && (category.includes('beef') || desc.includes('beef'))) score += 30

  return score
}

function selectBestMatch(matches, query) {
  if (!matches.length) return null
  const nonBranded = matches.filter((m) => m.raw?.dataType !== 'Branded')
  const topNonBranded = nonBranded[0]
  const topOverall = matches[0]

  if (!topOverall) return null
  if (!topNonBranded) return topOverall
  if (scoreSearchResult(topNonBranded, query) >= scoreSearchResult(topOverall, query) - 15) return topNonBranded
  return topOverall
}

function shouldUseFallbackInstead(best, matches, query) {
  if (scoreSearchResult(best, query) < 45) return true
  if (best.raw?.dataType !== 'Branded') return false
  if (isSimpleWholeFoodQuery(query)) return true

  const strongNonBranded = matches.find(
    (candidate) => candidate.raw?.dataType !== 'Branded' && isStrongWholeFoodCandidate(candidate, query),
  )
  return !strongNonBranded
}

function isStrongWholeFoodCandidate(candidate, query) {
  const desc = String(candidate.raw?.description || candidate.name || '').toLowerCase()
  const tokens = query.toLowerCase().split(/\s+/).filter(Boolean)
  const hasAllTokens = tokens.every((token) => desc.includes(token))
  return hasAllTokens && scoreSearchResult(candidate, query) >= 85
}

function isSimpleWholeFoodQuery(query) {
  const text = query.toLowerCase().trim()
  if (!text) return false
  if (text.match(/\b(with|and|plus|sandwich|salad|soup|sauce|juice)\b/)) return false
  return text.split(/\s+/).length <= 3
}

function getCache(key) {
  try {
    const cache = JSON.parse(localStorage.getItem(CACHE_KEY) || '{}')
    return cache[key]?.value || null
  } catch {
    return null
  }
}

function setCache(key, value) {
  try {
    const cache = JSON.parse(localStorage.getItem(CACHE_KEY) || '{}')
    cache[key] = { value, savedAt: Date.now() }
    localStorage.setItem(CACHE_KEY, JSON.stringify(cache))
  } catch {
    // Ignore cache write failures.
  }
}

function confidenceLabelFor(food) {
  if (food.source === 'USDA + fallback') return 'USDA match'
  if (food.source === 'USDA FoodData Central') return 'USDA match'
  if (food.source === 'Open Food Facts') return 'Exact barcode'
  if (food.source === 'Manual product') return 'User-created product'
  return 'Estimated fallback'
}

function hydrateCachedBarcodeItem(item) {
  return {
    ...item,
    id: `${item.foodId || item.id}_${Math.random().toString(36).slice(2, 7)}`,
    confidenceLabel: item.confidenceLabel || confidenceLabelFor(item),
  }
}

function buildAlternatives(query, matches = [], fallback = null, selected = null) {
  const fallbackMatches = fallbackSearch(query).slice(0, 6)
  const searchMatches = matches.slice(0, 6)
  const raw = [...fallbackMatches, ...searchMatches]
  if (fallback) raw.unshift(fallback)
  if (selected) raw.unshift(selected)

  const seen = new Set()
  return raw
    .map((food) => {
      const id = food.id || food.fdcId || slug(food.name)
      if (!id || seen.has(String(id))) return null
      seen.add(String(id))
      return {
        foodId: id,
        fdcId: food.fdcId,
        name: food.name,
        emoji: emojiFor(food.tags || inferTags(food.name)),
        source: food.source || 'local-fallback',
        confidenceLabel: confidenceLabelFor(food),
        tags: food.tags || inferTags(food.name),
        defaultGrams: food.defaultGrams || 100,
        nutrientsPer100g: food.nutrientsPer100g || mapFdcNutrientsToSimpleVit(food.raw?.foodNutrients || []),
      }
    })
    .filter((food) => food?.nutrientsPer100g)
}

function isExactFallbackMatch(food, query) {
  const text = query.toLowerCase().trim()
  return food.name?.toLowerCase() === text || food.aliases?.includes(text)
}

function getNamedCache(storageKey, key) {
  try {
    const cache = JSON.parse(localStorage.getItem(storageKey) || '{}')
    return cache[key]?.value || null
  } catch {
    return null
  }
}

function setNamedCache(storageKey, key, value) {
  try {
    const cache = JSON.parse(localStorage.getItem(storageKey) || '{}')
    cache[key] = { value, savedAt: Date.now() }
    localStorage.setItem(storageKey, JSON.stringify(cache))
  } catch {
    // Ignore cache write failures.
  }
}

function positiveNumber(value) {
  if (value === '' || value == null) return null
  const number = Number(value)
  return Number.isFinite(number) && number >= 0 ? number : null
}

function cleanFdcName(name = '') {
  return name.toLowerCase().replace(/\b\w/g, (m) => m.toUpperCase())
}

function inferTags(name = '') {
  const text = name.toLowerCase()
  const tags = []
  if (text.match(/pork|bacon|ham|sausage/)) tags.push('pork', 'meat')
  if (text.match(/beef|steak|liver/)) tags.push('beef', 'meat')
  if (text.match(/chicken|turkey|duck/)) tags.push('poultry', 'meat')
  if (text.match(/salmon|trout|tuna|sardine|mackerel|cod|haddock|fish/)) tags.push('fish')
  if (text.match(/shrimp|prawn|crab|lobster|mussel|oyster|scallop|squid/)) tags.push('shellfish')
  if (text.match(/milk|yoghurt|yogurt|cheese|butter|kefir/)) tags.push('dairy')
  if (text.match(/egg/)) tags.push('egg')
  if (text.match(/almond|walnut|cashew|peanut|pistachio|hazelnut/)) tags.push('nuts')
  if (text.match(/tofu|tempeh|edamame|soy/)) tags.push('soy')
  if (text.match(/bread|pasta|wheat|couscous|barley|noodle/)) tags.push('gluten')
  if (text.match(/orange|apple|banana|kiwi|berry|fruit|grape|mango/)) tags.push('fruit')
  if (text.match(/broccoli|spinach|kale|carrot|pepper|vegetable|potato/)) tags.push('vegetable')
  return [...new Set(tags)]
}

function emojiFor(tags) {
  if (tags.includes('fish')) return '🐟'
  if (tags.includes('shellfish')) return '🦐'
  if (tags.includes('meat')) return '🥩'
  if (tags.includes('egg')) return '🥚'
  if (tags.includes('dairy')) return '🥛'
  if (tags.includes('fruit')) return '🍊'
  if (tags.includes('vegetable')) return '🥦'
  if (tags.includes('nuts') || tags.includes('seeds')) return '🥜'
  if (tags.includes('soy')) return '🫘'
  return '🍽️'
}

function slug(value) {
  return String(value).toLowerCase().replace(/[^a-z0-9]+/g, '_').replace(/^_|_$/g, '')
}
