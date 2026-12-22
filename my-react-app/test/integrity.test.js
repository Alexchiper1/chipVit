import test from 'node:test'
import assert from 'node:assert/strict'
import { execFileSync } from 'node:child_process'
import { sumNutrients, analyzeDay, analyzeWeeklyTrends, averageRecordedNutrients, scaleFood } from '../src/lib/ai.js'
import { FOODS } from '../src/data/foods.js'
import { searchFallbackFoods } from '../src/data/foodDatabase.js'
import { mapFdcNutrientsToSimpleVit, normalizeNutrients, scaleNutrients, toSimpleVitUnit } from '../src/utils/nutrientMapper.js'
import { mapOpenFoodFactsNutrients } from '../src/utils/openFoodFacts.js'
import { createManualBarcodeProduct, analyzeBarcode } from '../src/services/nutritionService.js'
import { handleNutritionRequest } from '../supabase/functions/nutrition/handler.js'

test('unknown, explicit zero, partial totals and legacy aliases stay distinct without mutating history', () => {
  const logs = [{ name: 'Chicken breast', nutrients: { vitaminC: 0, vitB12: 0.04 } }, { nutrients: { protein: 8, vitaminC: null } }]
  const before = JSON.stringify(logs)
  const totals = sumNutrients(logs)
  assert.equal(totals.vitaminC, 0)
  assert.equal(totals.vitaminB12, 0.04)
  assert.equal(totals.calcium, null)
  assert.equal(totals.__complete.vitaminC, false)
  assert.equal(totals.__coverage.vitaminC, 1)
  assert.equal(totals.__available.calcium, false)
  assert.ok(!analyzeDay(totals, {}).low.some(row => row.key === 'vitaminC'))
  assert.equal(JSON.stringify(logs), before)
  assert.equal(sumNutrients([]).vitaminC, null)
  assert.equal(sumNutrients([{ nutrients: { vitaminC: 0 } }]).__complete.vitaminC, true)
})

test('fallback catalogue and legacy parser no longer manufacture missing nutrients', () => {
  assert.equal(searchFallbackFoods('chicken breast')[0].nutrientsPer100g.iodine, null)
  const log = scaleFood(FOODS[0], 100, 'g')
  assert.equal(log.nutrients.carbohydrates, 0)
  assert.equal(log.nutrients.iodine, null)
  assert.equal(log.source, 'local-fallback')
})

test('all mass conversions preserve precision and unsupported biological units remain unknown', () => {
  assert.equal(toSimpleVitUnit(1, 'g', 'µg'), 1000000)
  assert.equal(toSimpleVitUnit(500, 'μg', 'mg'), 0.5)
  assert.equal(toSimpleVitUnit(500, 'mcg', 'g'), 0.0005)
  assert.equal(toSimpleVitUnit(2, 'mg', 'ug'), 2000)
  assert.equal(toSimpleVitUnit(50, 'IU', 'µg'), null)
  const scaled = scaleNutrients({ vitaminB12: 0.04, sodium: 10, fibre: 0 }, 25)
  assert.equal(scaled.vitaminB12, 0.01)
  assert.equal(scaled.sodium, 2.5)
  assert.equal(scaled.fibre, 0)
  assert.equal(scaled.calcium, null)
  assert.throws(() => scaleNutrients({}, -1), RangeError)
  assert.throws(() => scaleNutrients({}, NaN), RangeError)
  assert.equal(normalizeNutrients({ protein: Infinity }).protein, null)
})

test('USDA detail and flat search payloads map units, forms and unknowns', () => {
  const nutrients = [
    { nutrientName: 'Energy', unitName: 'kJ', value: 418.4 },
    { nutrient: { name: 'Energy', unitName: 'kcal' }, amount: 101 },
    { nutrientName: 'Total lipid (fat)', unitName: 'g', value: 5 },
    { nutrientName: 'Vitamin A, IU', unitName: 'IU', value: 4000 },
    { nutrientName: 'Vitamin A, RAE', unitName: 'UG', value: 80 },
    { nutrientName: 'Vitamin B-12', unitName: 'mg', value: 0.00004 },
    { nutrientName: 'Folic acid', unitName: 'UG', value: 200 },
    { nutrientName: 'Calcium, Ca', unitName: 'mg', value: null },
    { nutrientName: '20:5 n-3 (EPA)', unitName: 'g', value: 0.4 },
  ]
  for (const list of [nutrients, [...nutrients].reverse()]) {
    const mapped = mapFdcNutrientsToSimpleVit(list)
    assert.equal(mapped.calories, 101)
    assert.equal(mapped.fat, 5)
    assert.equal(mapped.vitaminA, 80)
    assert.ok(Math.abs(mapped.vitaminB12 - 0.04) < 1e-10)
    assert.equal(mapped.vitaminB9, null)
    assert.equal(mapped.calcium, null)
    assert.equal(mapped.omega3, null)
  }
})

test('barcode unknowns, salt-to-sodium and kJ conversion do not override explicit zero', () => {
  const nutrients = mapOpenFoodFactsNutrients({ energy_100g: 418.4, salt_100g: 1.5, proteins_100g: 0 })
  assert.ok(Math.abs(nutrients.calories - 100) < 1e-10)
  assert.equal(nutrients.sodium, 600)
  assert.equal(nutrients.protein, 0)
  assert.equal(nutrients.vitaminD, null)
  assert.equal(mapOpenFoodFactsNutrients({ sodium_100g: 0, salt_100g: 1 }).sodium, 0)
})

test('manual label accepts every nutrient and rejects invalid serving/nutrient values', () => {
  const item = createManualBarcodeProduct('', { name: 'Label', servingGrams: 25, protein: 0, vitaminB7: 10, iodine: 15, copper: 0.02, manganese: 0.4 })
  assert.equal(item.nutrientsPer100g.iodine, 60)
  assert.equal(item.nutrients.copper, 0.02)
  assert.equal(item.nutrients.vitaminB7, 10)
  assert.equal(item.nutrients.protein, 0)
  assert.equal(item.nutrients.calcium, null)
  for (const grams of [0, -1, Infinity, 'invalid']) assert.throws(() => createManualBarcodeProduct('', { name: 'x', servingGrams: grams }))
  assert.throws(() => createManualBarcodeProduct('', { name: 'x', calories: -1 }))
})

test('weekly windows exclude stale/future records and averages disclose missing days', () => {
  const log = vitaminC => ({ logs: [{ nutrients: { vitaminC } }] })
  const days = { '2026-08-01': log(1), '2026-09-10': log(20), '2026-09-11': log(null), '2026-09-12': log(40), '2026-09-13': log(1) }
  const weekly = analyzeWeeklyTrends(days, {}, new Date(2026, 8, 12, 12))
  assert.equal(weekly.loggedDays, 3)
  assert.equal(weekly.rows.find(row => row.key === 'vitaminC').days, 2)
  const average = averageRecordedNutrients([log(20), log(null), log(40)])
  assert.equal(average.vitaminC, 30)
  assert.equal(average.__coverage.vitaminC, 2)
  assert.equal(average.__complete.vitaminC, false)
  assert.equal(average.calcium, null)
})

test('local diary keys survive UTC midnight and daylight saving boundaries', () => {
  const source = `import { localDateKey, dateKeyOffset } from './src/utils/dates.js'; console.log(JSON.stringify([localDateKey(new Date('2026-07-01T23:30:00Z')), dateKeyOffset(-1, new Date('2026-03-29T12:00:00Z'))]));`
  const output = execFileSync(process.execPath, ['--input-type=module', '-e', source], { cwd: new URL('..', import.meta.url), env: { ...process.env, TZ: 'Europe/Dublin' }, encoding: 'utf8' })
  assert.deepEqual(JSON.parse(output), ['2026-07-02', '2026-03-28'])
})

test('barcode lookup returns the product with editable serving and missing micros', async t => {
  t.mock.method(globalThis, 'fetch', async () => new Response(JSON.stringify({ status: 1, product: { product_name: 'Sample', brands: 'Brand', serving_quantity: 30, nutriments: { 'energy-kcal_100g': 400, proteins_100g: 20 } } })))
  const food = await analyzeBarcode('1234567890123')
  assert.equal(food.barcode, '1234567890123')
  assert.equal(food.servingGrams, 30)
  assert.equal(food.nutrients.calories, 120)
  assert.equal(sumNutrients([food]).vitaminD, null)
  assert.equal(food.source, 'Open Food Facts')
})

const config = { allowedOrigin: 'https://example.test', supabaseUrl: 'https://db.test', anonKey: 'public-key', fdcKey: 'server-only-secret' }
const request = (query = 'query=rice', headers = {}) => new Request(`https://edge.test/nutrition?${query}`, { headers: { Origin: config.allowedOrigin, Authorization: 'Bearer session', ...headers } })

test('USDA gateway authenticates and only proxies bounded food queries', async () => {
  const calls = []
  const fetcher = async (url) => { calls.push(String(url)); return new Response(JSON.stringify(calls.length === 1 ? { id: 'owner' } : { foods: [] })) }
  const response = await handleNutritionRequest(request(), config, fetcher)
  assert.equal(response.status, 200)
  assert.equal(calls.length, 2)
  assert.equal(new URL(calls[1]).hostname, 'api.nal.usda.gov')
  assert.equal(new URL(calls[1]).searchParams.get('api_key'), config.fdcKey)
  assert.equal((await response.text()).includes(config.fdcKey), false)
})

test('USDA gateway rejects missing auth, foreign origins, path injection and provider failures', async () => {
  const never = () => { throw new Error('Should not fetch') }
  assert.equal((await handleNutritionRequest(request('', { Authorization: '' }), config, never)).status, 401)
  assert.equal((await handleNutritionRequest(request('query=rice', { Origin: 'https://other.test' }), config, never)).status, 403)
  assert.equal((await handleNutritionRequest(request('fdcId=../../secrets'), config, never)).status, 400)
  assert.equal((await handleNutritionRequest(request(), config, async () => new Response('{}', { status: 401 }))).status, 401)
  const error = await handleNutritionRequest(request(), config, async () => { throw new Error(config.fdcKey) })
  assert.equal(error.status, 502)
  assert.equal((await error.text()).includes(config.fdcKey), false)
})
