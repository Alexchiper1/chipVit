const ALLERGY_TAGS = {
  nuts: ['nuts'],
  dairy: ['dairy'],
  gluten: ['gluten'],
  shellfish: ['shellfish'],
  eggs: ['egg'],
  soy: ['soy'],
}

const DIET_FORBIDS = {
  vegan: ['meat', 'poultry', 'beef', 'pork', 'fish', 'shellfish', 'dairy', 'egg', 'honey'],
  vegetarian: ['meat', 'poultry', 'beef', 'pork', 'fish', 'shellfish'],
  pescatarian: ['meat', 'poultry', 'beef', 'pork'],
  no_beef: ['beef'],
  halal: ['pork'],
  kosher: ['pork', 'shellfish'],
}

export function findPresetConflicts(tags = [], profile = {}) {
  const conflicts = []
  for (const allergy of profile.allergies || []) {
    const forbidden = ALLERGY_TAGS[allergy] || []
    if (forbidden.some((tag) => tags.includes(tag))) conflicts.push(`Contains ${allergy}`)
  }
  for (const diet of profile.diets || []) {
    const forbidden = DIET_FORBIDS[diet] || []
    if (forbidden.some((tag) => tags.includes(tag))) conflicts.push(`Not ${diet.replace('_', ' ')}`)
  }
  return [...new Set(conflicts)]
}

export function parseExclusionText(value = '') {
  return String(value)
    .replace(/[’]/g, "'")
    .split(/[,;\n]|\b(?:and|or)\b/i)
    .map((part) => part.trim().toLowerCase())
    .map((part) => {
      let cleaned = part
      const prefix = /^(?:please\s+)?(?:(?:i\s+)?(?:can't|cannot|can not|don't|do not)\s+(?:eat|have)|(?:i\s+)?(?:am\s+)?(?:avoid(?:ing)?|exclud(?:e|ing)|cut(?:ting)?\s+out)|allerg(?:ic|y)\s+to|without|no|not)\s+/i
      while (prefix.test(cleaned)) cleaned = cleaned.replace(prefix, '')
      return normalizeMatchText(cleaned)
    })
    .filter((term) => term.length > 1 && !['food', 'foods', 'other', 'custom', 'restriction', 'restrictions'].includes(term))
    .filter((term, index, terms) => terms.indexOf(term) === index)
}

export function findCustomExclusionConflicts(tags = [], foods = [], profile = {}) {
  return customExclusions(profile)
    .filter((term) => matchesCustomExclusion(term, tags, foods))
    .map((term) => `Avoids ${term}`)
}

function customExclusions(profile = {}) {
  const values = []
  if ((profile.diets || []).includes('custom')) values.push(profile.custom_diet)
  if ((profile.diets || []).includes('custom_religion')) values.push(profile.custom_religion)
  if ((profile.allergies || []).includes('custom')) values.push(profile.custom_allergies)
  return [...new Set(values.flatMap(parseExclusionText))]
}

function normalizeMatchText(value = '') {
  return String(value)
    .toLowerCase()
    .replace(/[_-]+/g, ' ')
    .replace(/[^a-z0-9\s]/g, ' ')
    .replace(/\s+/g, ' ')
    .trim()
}

function termVariants(term) {
  if (term.endsWith('ies') && term.length > 4) return [term, `${term.slice(0, -3)}y`]
  if (term.endsWith('s') && !term.endsWith('ss') && term.length > 3) return [term, term.slice(0, -1)]
  return [term, `${term}s`]
}

function matchesCustomExclusion(term, tags = [], foods = []) {
  const searchable = [
    ...tags,
    ...foods.flatMap((food) => {
      if (typeof food === 'string') return [food]
      return [food?.id, food?.name, ...(food?.aliases || []), ...(food?.tags || [])]
    }),
  ].filter(Boolean).map(normalizeMatchText)

  return termVariants(term).some((variant) => searchable.some((candidate) => (
    candidate === variant ||
    candidate.startsWith(`${variant} `) ||
    candidate.endsWith(` ${variant}`) ||
    candidate.includes(` ${variant} `)
  )))
}
