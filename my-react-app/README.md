# SimpleVit 🌱

**AI nutrition assistant** — log food in plain English, see your vitamin, mineral, macro, and hydration breakdown, and get personalised "what to eat next" recommendations that respect your diet, religion, allergies, and medical conditions.

Hackathon MVP built with **React 19 + Vite + React Router**. All data is mocked and persisted locally in `localStorage`, so it runs fully offline with no backend.

## Run it

```bash
cd my-react-app
npm install
npm run dev      # http://localhost:5173
```

On the sign-in screen, tap **“Explore with demo data (Priya)”** to load a sample profile + a week of meals and see every feature working.

## Features

- **Landing / auth / 4-step profile setup** (body metrics, diet & religion, allergies, medical conditions)
- **Dashboard** — full nutrition panel for macros, fats, vitamins, minerals, caffeine, water, daily nutrition score, low/high nutrients, AI summary, 3-day nutrient reminders
- **Log Food** — type `“200g chicken breast and 1 cup of rice”`, AI parses foods + portions and estimates a broad nutrient profile
- **What to Eat Next** — recommendations scored against missing vitamins, minerals, and nutrients, filtered by diet/allergy/medical rules
- **Calendar / History** — month calendar, per-day logs, weekly nutrient trends, best day, AI weekly insight
- **Dietary & Religion / Medical Conditions** — editable preference pages with condition-aware nutrition tips
- **Nicotine tracker** — count cigarettes, vape puffs, and snus portions; recommends reducing/stopping and prioritises vitamin C + antioxidant foods when usage is logged
- **Settings** — notifications, units, reminders, privacy, medical disclaimer
- **Desktop + mobile views** — same mobile UI preserved, with a wider desktop layout on larger screens

## How the "AI" works (mocked, deterministic)

| File | Responsibility |
|------|----------------|
| `src/data/foods.js` | Mock nutrition DB (per-100g values + portion → grams) for ~28 common foods |
| `src/data/nutrients.js` | Full tracked nutrient catalogue (macros, fat types, B-complex vitamins, A/C/D/E/F/G/K, minerals, caffeine, alcohol) |
| `src/data/targets.js` | Personalised daily nutrition targets and caps (calories, macros, vitamins, minerals, caffeine, medical adjustments) |
| `src/lib/ai.js` | Natural-language meal parsing, totals, low/high analysis, summary text, diet/allergy/medical filtering, recommendation scoring |
| `src/lib/store.jsx` | localStorage-backed app state (users, profile, food logs, water, nicotine counts, settings) |

## Data model (localStorage)

`user`, `profile`, `days[YYYY-MM-DD] = { logs[], water, cigarettes, vapePuffs, snus, notes }`, `settings` — mirroring the
Users / Profiles / FoodLogs / DailyNutrition / Recommendations / NicotineLog tables from the brief.

> SimpleVit provides general nutrition guidance only and is not a substitute for professional medical advice.
