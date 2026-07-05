import { searchFallbackFoods } from '../data/foodDatabase'
import { parseFoodInput, inferDefaultGrams } from '../utils/foodParser'
import { availableNutrients, mapFdcNutrientsToSimpleVit, scaleNutrients } from '../utils/nutrientMapper'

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
    const url = `${API_BASE}/foods/search?api_key=${encodeURIComponent(key)}&query=${encodeURIComponent(query)}&pageSize=8`
    const res = await fetch(url)
    if (!res.ok) throw new Error(`USDA search failed: ${res.status}`)
    const data = await res.json()
    const foods = (data.foods || []).map((food) => ({
      fdcId: food.fdcId,
      name: cleanFdcName(food.description),
      source: 'USDA FoodData Central',
      raw: food,
    }))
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
  const best = matches[0]
  if (!best) return null

  const food = best.fdcId ? await safeGetDetails(best) : best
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
    sourceLabel: food.source === 'USDA FoodData Central'
      ? 'Nutrition data from USDA FoodData Central where available.'
      : 'Nutrition data from local fallback estimates.',
  }
}

export function fallbackSearch(query) {
  return searchFallbackFoods(query).map((food) => ({
    ...food,
    source: 'local-fallback',
  }))
}

async function safeGetDetails(searchResult) {
  try {
    return await getFoodDetails(searchResult.fdcId)
  } catch {
    const fallback = fallbackSearch(searchResult.name)[0]
    if (fallback) return fallback
    return {
      ...searchResult,
      nutrientsPer100g: mapFdcNutrientsToSimpleVit(searchResult.raw?.foodNutrients || []),
      tags: inferTags(searchResult.name),
    }
  }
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
