import { searchFallbackFoods } from '../data/foodDatabase'
import { parseFoodInput, inferDefaultGrams } from '../utils/foodParser'
import { availableNutrients, mapFdcNutrientsToSimpleVit, mergeNutrients, scaleNutrients } from '../utils/nutrientMapper'

const API_BASE = 'https://api.nal.usda.gov/fdc/v1'
const CACHE_KEY = 'simplevit_fdc_cache_v1'

export async function parseAndAnalyzeMeal(input) {
  const parsed = parseFoodInput(input)
  const items = []
  for (const part of parsed) {
    const item = await getBestFoodMatch(part.query, part)
    if (item) items.push(item)
  }
  return items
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
  if (!best) return buildItemFromFood(fallback, parsedPart, query)

  if (best.fdcId && fallback && shouldUseFallbackInstead(best, matches, query)) {
    return buildItemFromFood(fallback, parsedPart, query)
  }

  const rawFood = best.fdcId ? await safeGetDetails(best, fallback) : best
  const food = best.fdcId ? mergeFoodWithFallback(rawFood, fallback) : rawFood
  return buildItemFromFood(food, parsedPart, query)
}

function buildItemFromFood(food, parsedPart = {}, query = '') {
  const defaultGrams = food.defaultGrams || inferDefaultGrams(food, parsedPart.original || query)
  const grams = parsedPart.quantity?.implicitServing
    ? parsedPart.quantity.amount * defaultGrams
    : parsedPart.grams || defaultGrams
  const nutrients = scaleNutrients(food.nutrientsPer100g, grams)
  return {
    id: `${food.id || food.fdcId || slug(food.name)}_${Math.random().toString(36).slice(2, 7)}`,
    foodId: food.id || food.fdcId || slug(food.name),
    fdcId: food.fdcId,
    name: food.name,
    emoji: emojiFor(food.tags || []),
    tags: food.tags || [],
    grams: Math.round(grams),
    portion: `${Math.round(grams)} g`,
    nutrients,
    availableNutrients: availableNutrients(nutrients),
    source: food.source || 'local-fallback',
    sourceLabel: buildSourceLabel(food),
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
