import { emptyTotals } from './nutrients'

// Baseline recommended daily intake (roughly adult averages).
const BASE_TARGETS = {
  calories: 2000,
  protein: 60,
  carbs: 260,
  fat: 70,
  fibre: 30,
  sugar: 50, // upper guide
  sodium: 2300, // upper guide
  vitA: 800,
  vitB1: 1.2,
  vitB2: 1.3,
  vitB3: 16,
  vitB5: 5,
  vitB6: 1.4,
  vitB7: 30,
  vitB9: 400,
  vitB12: 2.4,
  vitC: 90,
  vitD: 15,
  vitE: 15,
  vitK: 120,
  iron: 14,
  calcium: 1000,
  magnesium: 400,
  zinc: 11,
  potassium: 3500,
}

// Mifflin-St Jeor BMR -> TDEE for calorie target.
function calorieTarget(profile) {
  const { age = 30, gender = 'other', weight = 70, height = 170, activity = 'moderate', goal } = profile
  const w = Number(weight) || 70
  const h = Number(height) || 170
  const a = Number(age) || 30
  let bmr = 10 * w + 6.25 * h - 5 * a
  bmr += gender === 'male' ? 5 : gender === 'female' ? -161 : -78
  const factor = { sedentary: 1.2, light: 1.375, moderate: 1.55, active: 1.725 }[activity] || 1.4
  let cals = bmr * factor
  if (goal === 'weight_loss') cals -= 400
  if (goal === 'muscle_gain') cals += 300
  return Math.round(cals / 10) * 10
}

// Nutrients considered "upper limit" style (lower is better / cap).
export const CAP_NUTRIENTS = ['sugar', 'sodium']

export function getTargets(profile = {}) {
  const t = { ...BASE_TARGETS }
  t.calories = calorieTarget(profile)

  // Protein scales with weight and goal.
  const w = Number(profile.weight) || 70
  let perKg = 0.8
  if (profile.goal === 'muscle_gain') perKg = 1.7
  else if (profile.goal === 'weight_loss') perKg = 1.4
  else if (profile.activity === 'active') perKg = 1.2
  t.protein = Math.round(w * perKg)

  // Gender/age tweaks
  if (profile.gender === 'female') {
    t.iron = 18
    t.calcium = 1000
  }
  if (Number(profile.age) >= 51) t.calcium = 1200

  // Medical condition adjustments (nutrition guidance, not medical advice).
  const conditions = profile.conditions || []
  if (conditions.includes('low_iron') || conditions.includes('anaemia')) t.iron += 6
  if (conditions.includes('vit_d_deficiency')) t.vitD = 25
  if (conditions.includes('high_bp')) t.sodium = 1500
  if (conditions.includes('diabetes')) t.sugar = 30
  if (conditions.includes('high_cholesterol')) t.fat = 55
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
