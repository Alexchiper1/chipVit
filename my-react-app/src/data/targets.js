import { emptyTotals } from './nutrients'

// Baseline recommended daily intake (roughly adult averages).
const BASE_TARGETS = {
  calories: 2000,
  protein: 60,
  carbs: 260,
  netCarbs: 230,
  fat: 70,
  saturatedFat: 20,
  monoFat: 25,
  polyFat: 15,
  transFat: 0.5,
  omega3: 1.6,
  omega6: 12,
  fibre: 30,
  sugar: 50, // upper guide
  addedSugar: 30, // upper guide
  cholesterol: 300, // upper guide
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
  vitD1: 0,
  vitD2: 7.5,
  vitD3: 7.5,
  vitE: 15,
  vitF: 13.6,
  vitG: 1.3,
  vitK: 120,
  vitK1: 90,
  vitK2: 30,
  choline: 450,
  iron: 14,
  calcium: 1000,
  magnesium: 400,
  zinc: 11,
  potassium: 3500,
  phosphorus: 700,
  selenium: 55,
  copper: 0.9,
  manganese: 2.3,
  iodine: 150,
  chromium: 35,
  molybdenum: 45,
  chloride: 2300,
  fluoride: 4,
  caffeine: 400, // upper guide
  alcohol: 0, // no recommended intake
}

const AGE_TARGETS = {
  teen: {
    calcium: 1300,
    magnesium: 380,
    phosphorus: 1250,
    vitC: 75,
    vitD: 15,
    fibre: 25,
  },
  adultFemale: {
    vitC: 75,
    iron: 18,
    magnesium: 320,
    zinc: 8,
    potassium: 2600,
    choline: 425,
  },
  adultMale: {
    vitC: 90,
    iron: 8,
    magnesium: 420,
    zinc: 11,
    potassium: 3400,
    choline: 550,
  },
  olderAdult: {
    calcium: 1200,
    vitD: 20,
    chloride: 2000,
  },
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
export const CAP_NUTRIENTS = ['sugar', 'addedSugar', 'saturatedFat', 'transFat', 'cholesterol', 'sodium', 'caffeine', 'alcohol']

export function getTargets(profile = {}) {
  const t = { ...BASE_TARGETS }
  t.calories = calorieTarget(profile)

  // Protein scales with weight as a neutral nutrition target.
  const w = Number(profile.weight) || 70
  t.protein = Math.round(w * 0.8)
  t.carbs = Math.round((t.calories * 0.5) / 4)
  t.netCarbs = Math.max(0, t.carbs - t.fibre)
  t.fat = Math.round((t.calories * 0.3) / 9)
  t.saturatedFat = Math.round((t.calories * 0.1) / 9)
  t.addedSugar = Math.round((t.calories * 0.05) / 4)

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
  t.netCarbs = Math.max(0, t.carbs - t.fibre)

  // Medical condition adjustments (nutrition guidance, not medical advice).
  const conditions = profile.conditions || []
  if (conditions.includes('low_iron') || conditions.includes('anaemia')) t.iron += 6
  if (conditions.includes('vit_d_deficiency')) t.vitD = 25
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
