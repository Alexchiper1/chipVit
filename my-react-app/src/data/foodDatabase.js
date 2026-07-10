import { normalizeNutrients } from '../utils/nutrientMapper.js'

const base = {
  calories: 0, protein: 0, carbohydrates: 0, fat: 0, saturatedFat: 0, monounsaturatedFat: 0,
  polyunsaturatedFat: 0, transFat: 0, fibre: 0, sugar: 0, sodium: 0, cholesterol: 0,
  vitaminA: 0, vitaminB1: 0, vitaminB2: 0, vitaminB3: 0, vitaminB5: 0, vitaminB6: 0,
  vitaminB7: 0, vitaminB9: 0, vitaminB12: 0, vitaminC: 0, vitaminD: 0, vitaminE: 0,
  vitaminK: 0, choline: 0, iron: 0, calcium: 0, magnesium: 0, zinc: 0, potassium: 0,
  phosphorus: 0, copper: 0, manganese: 0, selenium: 0, iodine: 0, omega3: 0, omega6: 0,
  EPA: 0, DHA: 0, ALA: 0,
}

const n = (id, name, aliases, tags, per100, defaultGrams = 100) => ({
  id, name, aliases: aliases.map((a) => a.toLowerCase()), tags, defaultGrams,
  nutrientsPer100g: normalizeNutrients({ ...base, ...per100 }),
  source: 'local-fallback',
})

export const FALLBACK_FOODS = [
  n('beef_steak', 'Beef steak', ['beef steak', 'steak'], ['meat', 'beef'], { calories: 217, protein: 26, fat: 12, saturatedFat: 4.8, iron: 2.6, zinc: 6, vitaminB12: 2.6, selenium: 28, phosphorus: 200, cholesterol: 80 }, 150),
  n('minced_beef', 'Minced beef', ['minced beef', 'ground beef'], ['meat', 'beef'], { calories: 254, protein: 25, fat: 17, saturatedFat: 6.7, iron: 2.4, zinc: 5.5, vitaminB12: 2.4, selenium: 24, cholesterol: 88 }, 150),
  n('beef_liver', 'Beef liver', ['beef liver', 'liver'], ['meat', 'beef'], { calories: 135, protein: 20, fat: 3.6, saturatedFat: 1.2, vitaminA: 9442, vitaminB2: 2.8, vitaminB3: 13, vitaminB12: 59, iron: 6.5, zinc: 4, selenium: 39, copper: 12, phosphorus: 387 }, 100),
  n('roast_beef', 'Roast beef', ['roast beef'], ['meat', 'beef'], { calories: 170, protein: 29, fat: 6, saturatedFat: 2.3, iron: 2.3, zinc: 5, vitaminB12: 2.2, selenium: 30 }, 150),
  n('lamb', 'Lamb', ['lamb'], ['meat'], { calories: 258, protein: 25, fat: 17, saturatedFat: 7, iron: 1.9, zinc: 4.5, vitaminB12: 2.6, selenium: 26 }, 150),
  n('pork', 'Pork', ['pork'], ['meat', 'pork'], { calories: 242, protein: 27, fat: 14, saturatedFat: 5, vitaminB1: 0.7, vitaminB6: 0.5, zinc: 2.4, selenium: 35 }, 150),
  n('pork_chop', 'Pork chop', ['pork chop'], ['meat', 'pork'], { calories: 231, protein: 25, fat: 14, saturatedFat: 4.8, vitaminB1: 0.8, vitaminB6: 0.5, selenium: 36 }, 150),
  n('bacon', 'Bacon', ['bacon'], ['meat', 'pork', 'processed'], { calories: 541, protein: 37, fat: 42, saturatedFat: 14, sodium: 1717, cholesterol: 110, selenium: 65 }, 40),
  n('ham', 'Ham', ['ham'], ['meat', 'pork', 'processed'], { calories: 145, protein: 21, fat: 6, saturatedFat: 2, sodium: 1200, selenium: 30 }, 80),
  n('chicken_breast', 'Chicken breast, cooked, skinless', ['chicken', 'chicken breast', 'skinless chicken breast', 'cooked chicken breast', 'grilled chicken'], ['meat', 'poultry'], {
    calories: 165, protein: 31, carbohydrates: 0, fat: 3.5, saturatedFat: 1,
    monounsaturatedFat: 1, polyunsaturatedFat: 1, sodium: 45, cholesterol: 85,
    vitaminB1: 0.06, vitaminB2: 0.1, vitaminB3: 13, vitaminB5: 0.8, vitaminB6: 0.6,
    vitaminB12: 0.3, vitaminD: 0.1, choline: 72, phosphorus: 228, selenium: 24,
    potassium: 257, magnesium: 28, zinc: 0.9, iron: 0.6,
  }, 100),
  n('chicken_thigh', 'Chicken thigh', ['chicken thigh'], ['meat', 'poultry'], { calories: 209, protein: 26, fat: 11, saturatedFat: 3, vitaminB3: 7, vitaminB6: 0.4, selenium: 24, phosphorus: 200 }, 150),
  n('chicken_wings', 'Chicken wings', ['chicken wings', 'wings'], ['meat', 'poultry'], { calories: 290, protein: 27, fat: 20, saturatedFat: 5.6, vitaminB3: 7, selenium: 22 }, 150),
  n('turkey_breast', 'Turkey breast', ['turkey breast', 'turkey'], ['meat', 'poultry'], { calories: 135, protein: 30, fat: 1.5, vitaminB3: 10, vitaminB6: 0.7, phosphorus: 230, selenium: 31 }, 150),
  n('turkey_sandwich', 'Turkey sandwich', ['turkey sandwich'], ['meat', 'poultry', 'gluten'], { calories: 210, protein: 14, carbohydrates: 24, fat: 6, saturatedFat: 1.5, fibre: 2.5, sodium: 520, vitaminB3: 4, vitaminB6: 0.25, phosphorus: 160, selenium: 18 }, 180),
  n('turkey_mince', 'Turkey mince', ['turkey mince', 'ground turkey'], ['meat', 'poultry'], { calories: 170, protein: 27, fat: 7, saturatedFat: 2, vitaminB3: 9, selenium: 28 }, 150),
  n('duck', 'Duck', ['duck'], ['meat', 'poultry'], { calories: 337, protein: 19, fat: 28, saturatedFat: 10, iron: 2.7, selenium: 13 }, 150),
  n('venison', 'Venison', ['venison', 'deer'], ['meat'], { calories: 158, protein: 30, fat: 3.2, iron: 4.5, zinc: 4, vitaminB12: 6.3, selenium: 11 }, 150),
  n('goat', 'Goat', ['goat'], ['meat'], { calories: 143, protein: 27, fat: 3, iron: 3.7, zinc: 4, potassium: 385 }, 150),
  n('sausages', 'Sausages', ['sausages', 'sausage'], ['meat', 'pork', 'processed'], { calories: 301, protein: 12, fat: 27, saturatedFat: 9, sodium: 900, cholesterol: 65 }, 100),

  n('salmon', 'Salmon', ['salmon', 'grilled salmon'], ['fish'], { calories: 208, protein: 20, fat: 13, saturatedFat: 3.1, vitaminB3: 8, vitaminB6: 0.6, vitaminB12: 3.2, vitaminD: 11, vitaminE: 1.1, potassium: 363, phosphorus: 252, selenium: 36, omega3: 2.3, EPA: 0.6, DHA: 1.2, ALA: 0.1, cholesterol: 55 }, 150),
  n('smoked_salmon', 'Smoked salmon', ['smoked salmon'], ['fish', 'processed'], { calories: 117, protein: 18, fat: 4.3, sodium: 672, vitaminD: 8, vitaminB12: 3.2, selenium: 32, omega3: 1.8, EPA: 0.5, DHA: 0.9 }, 100),
  n('trout', 'Trout', ['trout'], ['fish'], { calories: 190, protein: 20, fat: 12, vitaminD: 16, vitaminB12: 4.5, selenium: 36, omega3: 1.8, EPA: 0.4, DHA: 0.9 }, 150),
  n('tuna', 'Tuna', ['tuna', 'canned tuna'], ['fish'], { calories: 132, protein: 28, fat: 1, sodium: 320, vitaminB3: 12, vitaminB6: 0.9, vitaminB12: 2.2, vitaminD: 2, selenium: 80, potassium: 252, omega3: 0.3, EPA: 0.05, DHA: 0.2 }, 120),
  n('sardines', 'Sardines', ['sardines'], ['fish'], { calories: 208, protein: 25, fat: 11, vitaminD: 4.8, vitaminB12: 8.9, calcium: 382, selenium: 52, phosphorus: 490, omega3: 1.5, EPA: 0.5, DHA: 0.7 }, 100),
  n('mackerel', 'Mackerel', ['mackerel'], ['fish'], { calories: 205, protein: 19, fat: 14, vitaminD: 16, vitaminB12: 8.7, selenium: 44, omega3: 2.6, EPA: 0.9, DHA: 1.4 }, 150),
  n('cod', 'Cod', ['cod'], ['fish'], { calories: 82, protein: 18, fat: 0.7, vitaminB12: 0.9, selenium: 33, phosphorus: 203, potassium: 413 }, 150),
  n('haddock', 'Haddock', ['haddock'], ['fish'], { calories: 90, protein: 20, fat: 0.6, vitaminB12: 1.2, selenium: 32, phosphorus: 220 }, 150),
  n('hake', 'Hake', ['hake'], ['fish'], { calories: 86, protein: 18, fat: 1.3, vitaminB12: 1, selenium: 30 }, 150),
  n('sea_bass', 'Sea bass', ['sea bass'], ['fish'], { calories: 124, protein: 23, fat: 3, vitaminB12: 2, selenium: 37, omega3: 0.7, DHA: 0.4 }, 150),
  n('tilapia', 'Tilapia', ['tilapia'], ['fish'], { calories: 96, protein: 20, fat: 1.7, vitaminB12: 1.6, selenium: 42, phosphorus: 170 }, 150),
  n('halibut', 'Halibut', ['halibut'], ['fish'], { calories: 111, protein: 23, fat: 2.3, vitaminD: 5, vitaminB12: 1.3, selenium: 46, magnesium: 28, omega3: 0.5, DHA: 0.3 }, 150),
  n('prawns', 'Prawns', ['prawns', 'shrimp'], ['shellfish'], { calories: 99, protein: 24, fat: 0.3, cholesterol: 189, vitaminB12: 1.1, selenium: 39, iodine: 35, phosphorus: 237 }, 120),
  n('crab', 'Crab', ['crab'], ['shellfish'], { calories: 97, protein: 19, fat: 1.5, vitaminB12: 9, zinc: 4.7, selenium: 40, copper: 0.7 }, 120),
  n('lobster', 'Lobster', ['lobster'], ['shellfish'], { calories: 89, protein: 19, fat: 0.9, vitaminB12: 1.4, zinc: 3, selenium: 42, copper: 1.5 }, 120),
  n('mussels', 'Mussels', ['mussels'], ['shellfish'], { calories: 86, protein: 12, fat: 2.2, vitaminB12: 12, iron: 3.9, manganese: 6.8, selenium: 44, omega3: 0.5, DHA: 0.3 }, 120),
  n('oysters', 'Oysters', ['oysters'], ['shellfish'], { calories: 68, protein: 7, fat: 2.5, vitaminB12: 16, zinc: 39, iron: 6, copper: 4.4, selenium: 63 }, 100),
  n('scallops', 'Scallops', ['scallops'], ['shellfish'], { calories: 88, protein: 17, fat: 0.8, vitaminB12: 1.4, magnesium: 37, phosphorus: 334, selenium: 24 }, 120),
  n('squid', 'Squid', ['squid', 'calamari'], ['shellfish'], { calories: 92, protein: 16, fat: 1.4, vitaminB12: 1.3, copper: 1.9, selenium: 45, phosphorus: 221 }, 120),

  n('eggs', 'Eggs', ['eggs', 'egg'], ['egg'], { calories: 143, protein: 13, fat: 9.5, saturatedFat: 3.1, cholesterol: 372, vitaminA: 160, vitaminB2: 0.5, vitaminB5: 1.5, vitaminB7: 25, vitaminB12: 0.9, vitaminD: 2, vitaminE: 1, vitaminB9: 44, choline: 294, iron: 1.8, zinc: 1.3, selenium: 31 }, 50),
  n('milk', 'Milk', ['milk'], ['dairy', 'drink'], { calories: 61, protein: 3.2, carbohydrates: 4.8, fat: 3.3, saturatedFat: 1.9, sugar: 5, sodium: 43, vitaminA: 46, vitaminB2: 0.18, vitaminB12: 0.5, vitaminD: 1.2, calcium: 113, potassium: 132, iodine: 16 }, 250),
  n('greek_yoghurt', 'Greek yoghurt', ['greek yoghurt', 'greek yogurt', 'yoghurt', 'yogurt'], ['dairy'], { calories: 97, protein: 9, carbohydrates: 3.9, fat: 5, saturatedFat: 3.2, sugar: 3.6, vitaminB2: 0.23, vitaminB12: 0.75, calcium: 110, potassium: 141, zinc: 0.5, iodine: 15 }, 150),
  n('cheddar', 'Cheddar cheese', ['cheddar', 'cheese'], ['dairy'], { calories: 402, protein: 25, carbohydrates: 1.3, fat: 33, saturatedFat: 19, sodium: 621, cholesterol: 105, vitaminA: 265, vitaminB12: 1.1, vitaminB2: 0.4, calcium: 721, zinc: 3.1, phosphorus: 512 }, 30),
  n('mozzarella', 'Mozzarella', ['mozzarella'], ['dairy'], { calories: 280, protein: 28, fat: 17, saturatedFat: 10, calcium: 505, phosphorus: 354, vitaminB12: 2.3 }, 30),
  n('cottage_cheese', 'Cottage cheese', ['cottage cheese'], ['dairy'], { calories: 98, protein: 11, carbohydrates: 3.4, fat: 4.3, saturatedFat: 1.7, sodium: 364, calcium: 83, phosphorus: 159, selenium: 10 }, 150),
  n('butter', 'Butter', ['butter'], ['dairy'], { calories: 717, fat: 81, saturatedFat: 51, cholesterol: 215, vitaminA: 684 }, 10),
  n('kefir', 'Kefir', ['kefir'], ['dairy', 'drink'], { calories: 55, protein: 3.5, carbohydrates: 4.5, fat: 2, calcium: 120, vitaminB12: 0.5, vitaminB2: 0.17 }, 250),
]

const veg = [
  ['broccoli', 'Broccoli', 34, 2.8, 7, 0.4, 2.6, 1.7, 33, { vitaminC: 89, vitaminK: 102, vitaminA: 31, vitaminB9: 63, calcium: 47, iron: 0.7, potassium: 316, magnesium: 21 }],
  ['spinach', 'Spinach', 23, 2.9, 3.6, 0.4, 2.2, 0.4, 79, { vitaminA: 469, vitaminC: 28, vitaminK: 483, vitaminB9: 194, iron: 2.7, magnesium: 79, potassium: 558 }],
  ['kale', 'Kale', 49, 4.3, 9, 0.9, 3.6, 2.3, 38, { vitaminA: 500, vitaminC: 93, vitaminK: 390, calcium: 150, manganese: 0.7 }],
  ['carrots', 'Carrots', 41, 0.9, 10, 0.2, 2.8, 4.7, 69, { vitaminA: 835, vitaminK: 13, potassium: 320 }],
  ['peppers', 'Peppers', 31, 1, 6, 0.3, 2.1, 4.2, 4, { vitaminC: 128, vitaminA: 157, vitaminB6: 0.3, vitaminE: 1.6 }],
  ['potatoes', 'Potatoes', 77, 2, 17, 0.1, 2.2, 0.8, 6, { vitaminC: 20, vitaminB6: 0.3, potassium: 425, magnesium: 23 }],
  ['sweet_potatoes', 'Sweet potatoes', 86, 1.6, 20, 0.1, 3, 4.2, 55, { vitaminA: 709, vitaminC: 2.4, vitaminB6: 0.2, potassium: 337 }],
]
veg.forEach(([id, name, calories, protein, carbohydrates, fat, fibre, sugar, sodium, extra]) => {
  FALLBACK_FOODS.push(n(id, name, [name.toLowerCase(), id.replace(/_/g, ' ')], ['vegetable'], { calories, protein, carbohydrates, fat, fibre, sugar, sodium, ...extra }, 80))
})

const simpleFoods = [
  ['apple', 'Apple', ['fruit'], { calories: 52, carbohydrates: 14, fibre: 2.4, sugar: 10, vitaminC: 5, potassium: 107 }, 100],
  ['banana', 'Banana', ['fruit'], { calories: 89, protein: 1.1, carbohydrates: 23, fibre: 2.6, sugar: 12, vitaminB6: 0.4, potassium: 358 }, 118],
  ['orange', 'Orange', ['fruit'], { calories: 47, carbohydrates: 12, fibre: 2.4, sugar: 9, vitaminC: 53, vitaminB9: 30, potassium: 181, calcium: 40 }, 130],
  ['orange_juice', 'Orange juice', ['fruit', 'drink'], { calories: 45, carbohydrates: 10, sugar: 8, vitaminC: 50, vitaminB9: 30, potassium: 200, calcium: 11 }, 250],
  ['kiwi', 'Kiwi', ['fruit'], { calories: 61, carbohydrates: 15, fibre: 3, sugar: 9, vitaminC: 93, vitaminK: 40, vitaminE: 1.5, potassium: 312 }, 75],
  ['strawberries', 'Strawberries', ['fruit'], { calories: 32, carbohydrates: 7.7, fibre: 2, sugar: 4.9, vitaminC: 59, manganese: 0.4 }, 100],
  ['blueberries', 'Blueberries', ['fruit'], { calories: 57, carbohydrates: 14.5, fibre: 2.4, sugar: 10, vitaminC: 10, vitaminK: 19, manganese: 0.3 }, 100],
  ['avocado', 'Avocado', ['fruit'], { calories: 160, protein: 2, carbohydrates: 9, fat: 15, saturatedFat: 2.1, monounsaturatedFat: 9.8, polyunsaturatedFat: 1.8, fibre: 6.7, vitaminE: 2.1, vitaminK: 21, vitaminB9: 81, potassium: 485, omega6: 1.7 }, 75],
  ['lentils', 'Lentils', ['legume'], { calories: 116, protein: 9, carbohydrates: 20, fibre: 8, sugar: 1.8, vitaminB9: 181, vitaminB1: 0.17, iron: 3.3, zinc: 1.3, magnesium: 36, potassium: 369 }, 150],
  ['chickpeas', 'Chickpeas', ['legume'], { calories: 164, protein: 8.9, carbohydrates: 27, fat: 2.6, fibre: 7.6, vitaminB9: 172, iron: 2.9, magnesium: 48, zinc: 1.5, potassium: 291 }, 150],
  ['kidney_beans', 'Kidney beans', ['legume'], { calories: 127, protein: 8.7, carbohydrates: 23, fibre: 6.4, vitaminB9: 130, iron: 2.9, magnesium: 45, potassium: 405 }, 150],
  ['tofu', 'Tofu', ['soy'], { calories: 76, protein: 8, carbohydrates: 1.9, fat: 4.8, calcium: 350, iron: 5.4, magnesium: 30, zinc: 0.8 }, 120],
  ['soybeans', 'Soybeans', ['soy', 'legume'], { calories: 172, protein: 18, carbohydrates: 8.4, fat: 9, fibre: 6, iron: 5.1, calcium: 102, magnesium: 86, phosphorus: 245, potassium: 515, vitaminB9: 54, omega3: 0.6, ALA: 0.6 }, 100],
  ['tempeh', 'Tempeh', ['soy'], { calories: 193, protein: 20, carbohydrates: 9, fat: 11, fibre: 7, iron: 2.7, magnesium: 81, phosphorus: 266, manganese: 1.3 }, 100],
  ['white_rice', 'White rice', ['grain'], { calories: 130, protein: 2.7, carbohydrates: 28, fat: 0.3, fibre: 0.4, vitaminB1: 0.02, magnesium: 12, iron: 0.2 }, 150],
  ['brown_rice', 'Brown rice', ['grain'], { calories: 112, protein: 2.6, carbohydrates: 23, fat: 0.9, fibre: 1.8, vitaminB1: 0.18, magnesium: 44, manganese: 1.1 }, 150],
  ['pasta', 'Pasta', ['gluten', 'grain'], { calories: 158, protein: 5.8, carbohydrates: 31, fat: 0.9, fibre: 1.8, vitaminB3: 1.5, iron: 1.3 }, 150],
  ['bread', 'Bread', ['gluten', 'grain'], { calories: 247, protein: 13, carbohydrates: 41, fat: 3.4, fibre: 7, sugar: 6, sodium: 400, vitaminB1: 0.3, vitaminB3: 4, iron: 2.5, magnesium: 76 }, 60],
  ['oats', 'Oats', ['gluten', 'grain'], { calories: 379, protein: 13, carbohydrates: 67, fat: 6.5, fibre: 10, vitaminB1: 0.5, vitaminB5: 1.3, iron: 4.7, zinc: 4, magnesium: 177, manganese: 4.9 }, 40],
  ['fortified_cereal', 'Fortified cereal', ['gluten', 'grain'], { calories: 370, protein: 8, carbohydrates: 80, fibre: 8, sugar: 12, iron: 12, vitaminB1: 1, vitaminB2: 1.2, vitaminB3: 14, vitaminB6: 1.4, vitaminB9: 200, vitaminB12: 2, vitaminD: 5 }, 40],
  ['almonds', 'Almonds', ['nuts'], { calories: 579, protein: 21, carbohydrates: 22, fat: 50, saturatedFat: 3.8, monounsaturatedFat: 31.5, polyunsaturatedFat: 12.3, fibre: 12.5, vitaminE: 25, calcium: 269, magnesium: 270, zinc: 3.1, omega6: 12 }, 30],
  ['walnuts', 'Walnuts', ['nuts'], { calories: 654, protein: 15, carbohydrates: 14, fat: 65, saturatedFat: 6.1, polyunsaturatedFat: 47, fibre: 6.7, magnesium: 158, copper: 1.6, manganese: 3.4, omega3: 9.1, ALA: 9.1, omega6: 38 }, 30],
  ['chia_seeds', 'Chia seeds', ['seeds'], { calories: 486, protein: 17, carbohydrates: 42, fat: 31, fibre: 34, calcium: 631, magnesium: 335, phosphorus: 860, zinc: 4.6, omega3: 17.8, ALA: 17.8, omega6: 5.8 }, 25],
  ['flax_seeds', 'Flax seeds', ['seeds'], { calories: 534, protein: 18, carbohydrates: 29, fat: 42, fibre: 27, magnesium: 392, phosphorus: 642, omega3: 22.8, ALA: 22.8, omega6: 5.9 }, 25],
  ['pumpkin_seeds', 'Pumpkin seeds', ['seeds'], { calories: 559, protein: 30, carbohydrates: 11, fat: 49, fibre: 6, iron: 8.8, zinc: 7.6, magnesium: 592, potassium: 809, phosphorus: 1233, omega6: 20 }, 28],
  ['olive_oil', 'Olive oil', ['oil'], { calories: 884, fat: 100, saturatedFat: 13.8, monounsaturatedFat: 73, polyunsaturatedFat: 10.5, vitaminE: 14 }, 14],
]
simpleFoods.forEach(([id, name, tags, nutrients, defaultGrams]) => {
  FALLBACK_FOODS.push(n(id, name, [name.toLowerCase(), id.replace(/_/g, ' ')], tags, nutrients, defaultGrams))
})

// Alias-only entries reuse close matches so common inputs still resolve.
const aliasPairs = {
  tomahawk_steak: 'beef_steak', ribeye_steak: 'beef_steak', sirloin_steak: 'beef_steak', fillet_steak: 'beef_steak',
  t_bone_steak: 'beef_steak', rump_steak: 'beef_steak', beef_burger: 'minced_beef', meatballs: 'minced_beef',
  grilled_chicken: 'chicken_breast', roast_chicken: 'chicken_breast', chicken_salad: 'chicken_breast',
  vegetable_soup: 'broccoli', tomato_soup: 'peppers', chicken_soup: 'chicken_breast', lentil_soup: 'lentils',
  minestrone_soup: 'kidney_beans', caesar_salad: 'spinach', greek_salad: 'spinach', garden_salad: 'spinach',
  mixed_salad: 'spinach', potato_salad: 'potatoes', fruit_salad: 'apple', sweet_potato: 'sweet_potatoes',
  lettuce: 'spinach', rocket: 'spinach', cabbage: 'kale', red_cabbage: 'kale', cauliflower: 'broccoli',
  peas: 'kidney_beans', green_beans: 'broccoli', asparagus: 'broccoli', courgette: 'broccoli',
  aubergine: 'broccoli', mushrooms: 'broccoli', onion: 'carrots', garlic: 'onion', chilli: 'peppers',
  tomato: 'peppers', cucumber: 'lettuce', celery: 'lettuce', beetroot: 'carrots', sweetcorn: 'white_rice',
  butternut_squash: 'sweet_potatoes', pumpkin: 'sweet_potatoes', leeks: 'onion', brussels_sprouts: 'broccoli',
  pak_choi: 'spinach', raspberries: 'strawberries', blackberries: 'blueberries', grapes: 'apple',
  mango: 'orange', pineapple: 'orange', pear: 'apple', peach: 'apple', plum: 'apple', watermelon: 'orange',
  melon: 'orange', lemon: 'orange', lime: 'orange', grapefruit: 'orange', cherries: 'blueberries',
  pomegranate: 'blueberries', black_beans: 'kidney_beans', baked_beans: 'kidney_beans',
  edamame: 'soybeans', soybeans: 'tofu', rice: 'white_rice', quinoa: 'brown_rice', couscous: 'pasta', bulgur_wheat: 'brown_rice',
  barley: 'oats', cereal: 'fortified_cereal', tortilla: 'bread', noodles: 'pasta', cashews: 'almonds',
  peanuts: 'almonds', pistachios: 'almonds', hazelnuts: 'almonds', sunflower_seeds: 'pumpkin_seeds',
  sesame_seeds: 'pumpkin_seeds', sunflower_oil: 'olive_oil', coconut_oil: 'olive_oil', avocado_oil: 'olive_oil',
  natural_yoghurt: 'greek_yoghurt',
}

for (const [id, sourceId] of Object.entries(aliasPairs)) {
  const source = FALLBACK_FOODS.find((f) => f.id === sourceId)
  if (source) {
    FALLBACK_FOODS.push({ ...source, id, name: title(id), aliases: [id.replace(/_/g, ' '), title(id).toLowerCase()] })
  }
}

export function searchFallbackFoods(query) {
  const q = query.toLowerCase().trim()
  return FALLBACK_FOODS
    .map((food) => ({ food, score: scoreFood(food, q) }))
    .filter((x) => x.score > 0)
    .sort((a, b) => b.score - a.score)
    .map((x) => x.food)
}

function scoreFood(food, query) {
  if (food.name.toLowerCase() === query) return 100
  if (food.aliases.includes(query)) return 90
  if (food.aliases.some((a) => a.includes(query) || query.includes(a))) return 70
  if (food.name.toLowerCase().includes(query) || query.includes(food.name.toLowerCase())) return 60
  return 0
}

function title(id) {
  return id.replace(/_/g, ' ').replace(/\b\w/g, (m) => m.toUpperCase())
}
