import assert from 'node:assert/strict'
import test from 'node:test'
import { searchFallbackFoods } from '../src/data/foodDatabase.js'
import { parseFoodInput } from '../src/utils/foodParser.js'
import { mapOpenFoodFactsNutrients } from '../src/utils/openFoodFacts.js'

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
