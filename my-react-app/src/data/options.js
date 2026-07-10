export const GENDERS = [
  { key: 'female', label: 'Female', icon: 'female' },
  { key: 'male', label: 'Male', icon: 'male' },
  { key: 'other', label: 'Prefer not to say', icon: 'user' },
]

export const DIETS = [
  { key: 'halal', label: 'Halal', emoji: '🌙' },
  { key: 'kosher', label: 'Kosher', emoji: '✡️' },
  { key: 'no_beef', label: 'No Beef', emoji: '🚫🐄' },
  { key: 'vegetarian', label: 'Vegetarian', emoji: '🥬' },
  { key: 'vegan', label: 'Vegan', emoji: '🌱' },
  { key: 'pescatarian', label: 'Pescatarian', emoji: '🐟' },
  { key: 'none', label: 'No Restriction', emoji: '🍽️' },
  { key: 'custom', label: 'Custom', emoji: '⚙️' },
]

export const ALLERGIES = [
  { key: 'nuts', label: 'Nuts', emoji: '🥜' },
  { key: 'dairy', label: 'Dairy', emoji: '🥛' },
  { key: 'gluten', label: 'Gluten', emoji: '🌾' },
  { key: 'shellfish', label: 'Shellfish', emoji: '🦐' },
  { key: 'eggs', label: 'Eggs', emoji: '🥚' },
  { key: 'soy', label: 'Soy', emoji: '🫘' },
  { key: 'custom', label: 'Other / Custom', emoji: '✍️' },
]

export const CONDITIONS = [
  { key: 'low_iron', label: 'Low Iron', emoji: '🩸' },
  { key: 'diabetes', label: 'Diabetes', emoji: '💧' },
  { key: 'high_bp', label: 'High Blood Pressure', emoji: '❤️' },
  { key: 'high_cholesterol', label: 'High Cholesterol', emoji: '💛' },
  { key: 'anaemia', label: 'Anaemia', emoji: '🔬' },
  { key: 'vit_d_deficiency', label: 'Vitamin D Deficiency', emoji: '☀️' },
  { key: 'ibs', label: 'IBS', emoji: '🌀' },
  { key: 'kidney', label: 'Kidney Issues', emoji: '🫘' },
]

export function toggle(arr, key) {
  const a = arr || []
  return a.includes(key) ? a.filter((k) => k !== key) : [...a, key]
}
