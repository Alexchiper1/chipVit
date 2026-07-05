# SimpleVit 🌱

**AI nutrition assistant** — log food in plain English, see your nutrient breakdown, and get personalised "what to eat next" recommendations that respect your diet, religion, allergies, and medical conditions.

Hackathon MVP built with **React 19 + Vite + React Router**. All data is mocked and persisted locally in `localStorage`, so it runs fully offline with no backend.

## Run it

```bash
cd my-react-app
npm install
npm run dev      # http://localhost:5173
```

On the sign-in screen, tap **“Explore with demo data (Priya)”** to load a sample profile + a week of meals and see every feature working.

## Features

- **Landing / auth / 4-step profile setup** (body metrics, goal, diet & religion, allergies, medical conditions)
- **Dashboard** — calories, key nutrient tiles, water tracker, daily score ring, nutrients low/high, AI summary
- **Log Food** — type `“200g chicken breast and 1 cup of rice”`, AI parses foods + portions and estimates 25 nutrients
- **What to Eat Next** — recommendations scored against missing nutrients, filtered by diet/allergy/medical rules
- **Calendar / History** — month calendar, per-day logs, weekly nutrient trends, best day, AI weekly insight
- **Dietary & Religion / Medical Conditions** — editable preference pages with condition-aware nutrition tips
- **Fresh-Air Break tracker** — hourly break ideas, breathing exercise, optional cigarette log (never encourages smoking)
- **Settings** — notifications, units, reminders, privacy, medical disclaimer

## How the "AI" works (mocked, deterministic)

| File | Responsibility |
|------|----------------|
| `src/data/foods.js` | Mock nutrition DB (per-100g values + portion → grams) for ~28 common foods |
| `src/data/nutrients.js` | 25 tracked nutrients (macros, vitamins A–K + B group, minerals) |
| `src/data/targets.js` | Personalised daily targets (Mifflin-St Jeor calories, protein by weight/goal, medical adjustments) |
| `src/lib/ai.js` | Natural-language meal parsing, totals, low/high analysis, summary text, diet/allergy/medical filtering, recommendation scoring |
| `src/lib/store.jsx` | localStorage-backed app state (users, profile, food logs, water, smoking, settings) |

## Data model (localStorage)

`user`, `profile`, `days[YYYY-MM-DD] = { logs[], water, cigarettes, notes }`, `settings` — mirroring the
Users / Profiles / FoodLogs / DailyNutrition / Recommendations / SmokingLog tables from the brief.

> SimpleVit provides general nutrition guidance only and is not a substitute for professional medical advice.
