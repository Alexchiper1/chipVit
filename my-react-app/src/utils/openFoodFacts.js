function positiveNumber(value) {
  if (value === '' || value == null) return null
  const number = Number(value)
  return Number.isFinite(number) && number >= 0 ? number : null
}

export function mapOpenFoodFactsNutrients(values = {}) {
  const grams = (key) => positiveNumber(values[`${key}_100g`])
  const milligrams = (key) => {
    const value = grams(key)
    return value == null ? null : value * 1000
  }
  const micrograms = (key) => {
    const value = grams(key)
    return value == null ? null : value * 1_000_000
  }

  return {
    calories: grams('energy-kcal') ?? (grams('energy') == null ? null : grams('energy') / 4.184), protein: grams('proteins'), carbohydrates: grams('carbohydrates'), fat: grams('fat'),
    saturatedFat: grams('saturated-fat'), monounsaturatedFat: grams('monounsaturated-fat'),
    polyunsaturatedFat: grams('polyunsaturated-fat'), transFat: grams('trans-fat'),
    fibre: grams('fiber') ?? grams('fibre'), sugar: grams('sugars'), sodium: milligrams('sodium') ?? (grams('salt') == null ? null : grams('salt') * 400),
    cholesterol: milligrams('cholesterol'), vitaminA: micrograms('vitamin-a'), vitaminB1: milligrams('vitamin-b1'),
    vitaminB2: milligrams('vitamin-b2'), vitaminB3: milligrams('vitamin-pp'), vitaminB5: milligrams('pantothenic-acid'),
    vitaminB6: milligrams('vitamin-b6'), vitaminB7: micrograms('biotin'), vitaminB9: micrograms('folates'),
    vitaminB12: micrograms('vitamin-b12'), vitaminC: milligrams('vitamin-c'), vitaminD: micrograms('vitamin-d'),
    vitaminE: milligrams('vitamin-e'), vitaminK: micrograms('vitamin-k'), choline: milligrams('choline'),
    iron: milligrams('iron'), calcium: milligrams('calcium'), magnesium: milligrams('magnesium'), zinc: milligrams('zinc'),
    potassium: milligrams('potassium'), phosphorus: milligrams('phosphorus'), copper: milligrams('copper'),
    manganese: milligrams('manganese'), selenium: micrograms('selenium'), iodine: micrograms('iodine'),
    omega3: grams('omega-3-fat'), omega6: grams('omega-6-fat'),
  }
}
