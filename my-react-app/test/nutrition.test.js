import assert from 'node:assert/strict'
import test from 'node:test'
import { searchFallbackFoods } from '../src/data/foodDatabase.js'
import { analyzeWeeklyTrends } from '../src/lib/ai.js'
import { createManualBarcodeProduct } from '../src/services/nutritionService.js'
import { parseFoodInput } from '../src/utils/foodParser.js'
import { mapOpenFoodFactsNutrients } from '../src/utils/openFoodFacts.js'
import { gramsFromPortion } from '../src/utils/portionUnits.js'

test('100g cooked chicken breast includes the requested nutrient profile', () => {
  const chicken = searchFallbackFoods('chicken breast')[0]

  assert.equal(chicken.name, 'Chicken breast, cooked, skinless')
  assert.deepEqual(
    {
      calories: chicken.nutrientsPer100g.calories,
      protein: chicken.nutrientsPer100g.protein,
      fat: chicken.nutrientsPer100g.fat,
      vitaminB3: chicken.nutrientsPer100g.vitaminB3,
      vitaminB6: chicken.nutrientsPer100g.vitaminB6,
      phosphorus: chicken.nutrientsPer100g.phosphorus,
      selenium: chicken.nutrientsPer100g.selenium,
    },
    { calories: 165, protein: 31, fat: 3.5, vitaminB3: 13, vitaminB6: 0.6, phosphorus: 228, selenium: 24 },
  )
})

test('plain-English meals split into foods and preserve a 100g amount', () => {
  const parsed = parseFoodInput('100g chicken breast, caesar salad and sweet potato')

  assert.equal(parsed.length, 3)
  assert.deepEqual(parsed.map((item) => item.query), ['chicken breast', 'caesar salad', 'sweet potato'])
  assert.equal(parsed[0].grams, 100)
})

test('common cuts, salads, soups, and vegetables have offline matches', () => {
  for (const food of ['tomahawk steak', 'chicken wings', 'caesar salad', 'vegetable soup', 'sweet potato']) {
    assert.ok(searchFallbackFoods(food).length > 0, `${food} should have a fallback match`)
  }
})

test('steak resolves to beef steak offline', () => {
  const steak = searchFallbackFoods('steak')[0]

  assert.equal(steak.name, 'Beef steak')
})

test('portion units convert to grams for recalculating nutrients', () => {
  const steak = searchFallbackFoods('steak')[0]

  assert.equal(Math.round(gramsFromPortion(1, 'serving', steak)), 150)
  assert.equal(Math.round(gramsFromPortion(2, 'oz', steak)), 57)
  assert.equal(Math.round(gramsFromPortion(0.5, 'lb', steak)), 227)
  assert.equal(Math.round(gramsFromPortion(1, 'cup', steak)), 140)
})

test('Open Food Facts nutrients convert grams to SimpleVit units', () => {
  const result = mapOpenFoodFactsNutrients({
    'energy-kcal_100g': 165,
    proteins_100g: 31,
    sodium_100g: 0.045,
    'vitamin-b6_100g': 0.0006,
    selenium_100g: 0.000024,
  })

  assert.equal(result.calories, 165)
  assert.equal(result.protein, 31)
  assert.equal(result.sodium, 45)
  assert.equal(result.vitaminB6, 0.6)
  assert.equal(result.selenium, 24)
})

test('manual barcode product creates per-100g nutrients from serving label', () => {
  const item = createManualBarcodeProduct('', {
    name: 'Test Protein Bar',
    servingGrams: 50,
    calories: 200,
    protein: 20,
    carbohydrates: 18,
    fat: 7,
  })

  assert.equal(item.name, 'Test Protein Bar')
  assert.equal(item.confidenceLabel, 'User-created product')
  assert.equal(item.nutrientsPer100g.calories, 400)
  assert.equal(item.nutrientsPer100g.protein, 40)
})

test('weekly trend analysis finds repeated nutrient gaps', () => {
  const days = {
    '2026-07-01': { logs: [{ nutrients: { vitaminC: 10 }, grams: 100 }] },
    '2026-07-02': { logs: [{ nutrients: { vitaminC: 12 }, grams: 100 }] },
    '2026-07-03': { logs: [{ nutrients: { vitaminC: 14 }, grams: 100 }] },
  }

  const trends = analyzeWeeklyTrends(days, { age: 30, gender: 'male', weight: 70, height: 170 }, new Date(2026, 6, 3, 12))

  assert.equal(trends.loggedDays, 3)
  assert.ok(trends.low.some((row) => row.key === 'vitaminC'))
})
