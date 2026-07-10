import assert from 'node:assert/strict'
import test from 'node:test'
import { findCustomExclusionConflicts, findPresetConflicts, parseExclusionText } from '../src/utils/exclusions.js'

test('custom food exclusions block matching recommendations only', () => {
  const profile = { diets: ['custom'], custom_diet: 'I am cutting out chicken and lettuce' }

  assert.deepEqual(parseExclusionText(profile.custom_diet), ['chicken', 'lettuce'])
  assert.deepEqual(findCustomExclusionConflicts(['poultry'], ['Chicken breast'], profile), ['Avoids chicken'])
  assert.deepEqual(findCustomExclusionConflicts(['vegetable'], ['Broccoli'], profile), [])
})

test('preset religious, dietary, and allergy rules block unsafe foods', () => {
  assert.deepEqual(findPresetConflicts(['pork'], { diets: ['halal'] }), ['Not halal'])
  assert.deepEqual(findPresetConflicts(['shellfish'], { diets: ['kosher'] }), ['Not kosher'])
  assert.deepEqual(findPresetConflicts(['poultry'], { diets: ['vegetarian'] }), ['Not vegetarian'])
  assert.deepEqual(findPresetConflicts(['nuts'], { allergies: ['nuts'] }), ['Contains nuts'])
})
