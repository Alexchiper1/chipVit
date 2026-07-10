import { emptyTotals } from './nutrients.js'

// Adult reference targets. Personalised tweaks are applied in getTargets().
const BASE_TARGETS = {
  calories: 2000,
  protein: 60,
  carbohydrates: 260,
  fat: 70,
  saturatedFat: 20,
  monounsaturatedFat: 25,
  polyunsaturatedFat: 15,
  transFat: 0.5,
  fibre: 30,
  sugar: 50,
  sodium: 2300,
  cholesterol: 300,
  vitaminA: 800,
  vitaminB1: 1.2,
  vitaminB2: 1.3,
  vitaminB3: 16,
  vitaminB5: 5,
  vitaminB6: 1.4,
  vitaminB7: 30,
  vitaminB9: 400,
  vitaminB12: 2.4,
  vitaminC: 90,
  vitaminD: 15,
  vitaminE: 15,
  vitaminK: 120,
  choline: 450,
  iron: 14,
  calcium: 1000,
  magnesium: 400,
  zinc: 11,
  potassium: 3400,
  phosphorus: 700,
  copper: 0.9,
  manganese: 2.3,
  selenium: 55,
  iodine: 150,
  omega3: 1.6,
  omega6: 12,
  EPA: 0.25,
  DHA: 0.25,
  ALA: 1.1,
}

const AGE_TARGETS = {
  teen: { calcium: 1300, magnesium: 380, phosphorus: 1250, vitaminC: 75, vitaminD: 15, fibre: 25 },
  adultFemale: { vitaminC: 75, iron: 18, magnesium: 320, zinc: 8, potassium: 2600, choline: 425, ALA: 1.1 },
  adultMale: { vitaminC: 90, iron: 8, magnesium: 420, zinc: 11, potassium: 3400, choline: 550, ALA: 1.6 },
  olderAdult: { calcium: 1200, vitaminD: 20 },
}

// Mifflin-St Jeor BMR -> TDEE for calorie target.
function calorieTarget(profile) {
  const { age = 30, gender = 'other', weight = 70, height = 170 } = profile
  const w = Number(weight) || 70
  const h = Number(height) || 170
  const a = Number(age) || 30
  let bmr = 10 * w + 6.25 * h - 5 * a
  bmr += gender === 'male' ? 5 : gender === 'female' ? -161 : -78
  const cals = bmr * 1.35
  return Math.round(cals / 10) * 10
}

// Nutrients considered "upper limit" style (lower is better / cap).
export const CAP_NUTRIENTS = ['sugar', 'saturatedFat', 'transFat', 'cholesterol', 'sodium']

export function getTargets(profile = {}) {
  const t = { ...BASE_TARGETS }
  t.calories = calorieTarget(profile)

  // Protein scales with weight as a neutral nutrition target.
  const w = Number(profile.weight) || 70
  t.protein = Math.round(w * 0.8)
  t.carbohydrates = Math.round((t.calories * 0.5) / 4)
  t.fat = Math.round((t.calories * 0.3) / 9)
  t.saturatedFat = Math.round((t.calories * 0.1) / 9)

  // Gender/age tweaks
  const age = Number(profile.age) || 30
  if (age >= 14 && age <= 18) {
    Object.assign(t, AGE_TARGETS.teen)
    if (profile.gender === 'female') t.iron = 15
    if (profile.gender === 'male') {
      t.iron = 11
      t.zinc = 11
    }
  } else if (profile.gender === 'female') {
    Object.assign(t, AGE_TARGETS.adultFemale)
  } else if (profile.gender === 'male') {
    Object.assign(t, AGE_TARGETS.adultMale)
  }
  if (age >= 51) Object.assign(t, AGE_TARGETS.olderAdult)

  // Medical condition adjustments (nutrition guidance, not medical advice).
  const conditions = profile.conditions || []
  if (conditions.includes('low_iron') || conditions.includes('anaemia')) t.iron += 6
  if (conditions.includes('vit_d_deficiency')) t.vitaminD = 25
  if (conditions.includes('high_bp')) t.sodium = 1500
  if (conditions.includes('diabetes')) t.sugar = 30
  if (conditions.includes('high_cholesterol')) {
    t.fat = 55
    t.saturatedFat = 13
    t.cholesterol = 200
  }
  if (conditions.includes('kidney')) t.potassium = 2500

  return t
}

// Percent of target met (capped at 100 for display; raw available separately).
export function pct(value, target) {
  if (!target) return 0
  return Math.min(100, Math.round((value / target) * 100))
}

export function rawPct(value, target) {
  if (!target) return 0
  return Math.round((value / target) * 100)
}

export { emptyTotals }
