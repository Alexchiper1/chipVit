# ChipVit browser diary

This release stores a single adult diary in this browser profile. No sign-in, cloud sync, USDA gateway or cloud account removal is available. Legacy data stays separate. Earlier cloud setup instructions below are historical and do not enable these features. Do not replace an active cloud service without arranging access for existing users.

Build with npm ci and npm run build. Publish dist using the root hosting configuration. Set VITE_PUBLIC_PRIVACY_EMAIL to a monitored public address and confirm operator identity, hosting log retention, processors and international transfers in the notice before public use. VITE_DONATION_2_URL, VITE_DONATION_5_URL and VITE_DONATION_10_URL are optional live checkout URLs. Verify headers, barcode camera, export and withdrawal on the deployed site.

## Historical implementation notes

# ChipVit (evolving from SimpleVit)

This is the existing SimpleVit application, upgraded in phases. Read [the audit and migration plan](CHIPLIFER_MIGRATION.md) for the current features, schema, findings and remaining product roadmap. Life tracking, native health sync and LLM chat are not yet implemented.

**Nutrition companion** — log food in plain English, see your vitamin, mineral, macro, and hydration breakdown, and get personalised "what to eat next" recommendations that respect your diet, religion, allergies, and medical conditions.

Built with **React 19 + Vite + React Router**. Food lookup uses an authenticated Supabase Edge Function for USDA FoodData Central, caches results in `localStorage`, and falls back to a clearly labelled approximate local catalogue. Missing nutrient data remains null, and partial totals disclose coverage.

## Run it

```bash
cd my-react-app
npm install
npm run dev      # http://localhost:5173
```

Optional USDA setup:

```bash
cp .env.example .env
# set VITE_SUPABASE_URL and VITE_SUPABASE_ANON_KEY if using Supabase Auth + sync
# configure server-only FDC_API_KEY and APP_ORIGIN; see DEPLOYMENT.md
```

Without Supabase, the app uses browser-only demo storage. This is not secure account authentication; use sample details. Existing SimpleVit storage keys and saved records remain compatible.

Packaged foods can also be scanned by EAN/UPC barcode. SimpleVit uses Open Food Facts for the exact product, supports manual barcode entry, and recalculates all available nutrients when the eaten amount changes.

## Features

- **Landing / auth / 4-step profile setup** (body metrics, diet & religion, allergies, medical conditions)
- **Dashboard** — full nutrition panel for macros, vitamins, minerals, fatty acids, water, daily nutrition score, low/high nutrients, calculated summary, 3-day nutrient reminders
- **Log Food** — type `“200g salmon with rice and broccoli”`, USDA/local lookup parses foods + portions and estimates a broad nutrient profile
- **What to Eat Next** — recommendations scored against missing vitamins, minerals, and nutrients, filtered by diet/allergy/medical rules
- **Calendar / History** — month calendar, per-day logs, weekly nutrient trends, best day, calculated weekly insight
- **Dietary & Religion / Medical Conditions** — editable preference pages with condition-aware nutrition tips
- **Nicotine tracker** — count cigarettes, vape puffs, and snus portions; recommends reducing/stopping and prioritises vitamin C + antioxidant foods when usage is logged
- **Settings** — notifications, units, reminders, privacy, medical disclaimer
- **Desktop + mobile views** — same mobile UI preserved, with a wider desktop layout on larger screens

## How nutrition lookup works

| File | Responsibility |
|------|----------------|
| `src/services/nutritionService.js` | Uses the authenticated USDA gateway, caches API results, falls back locally |
| `src/lib/supabase.js` | Supabase client bootstrap for auth and per-user cloud sync |
| `src/utils/foodParser.js` | Splits plain-English meals and detects portions like grams, cups, slices, fillets |
| `src/utils/nutrientMapper.js` | Maps USDA nutrients into SimpleVit fields, including ALA/EPA/DPA/DHA omega-3 calculation |
| `src/data/foodDatabase.js` | Expanded local fallback database with approximate per-100g values |
| `src/data/nutrients.js` | Canonical nutrient catalogue (macros, vitamins, minerals, fatty acids) |
| `src/data/targets.js` | Personalised daily nutrition targets and caps (calories, macros, vitamins, minerals, app goals; reference review pending) |
| `src/lib/ai.js` | Totals, low/high analysis, summary text, diet/allergy/medical filtering, recommendation scoring |
| `src/lib/store.jsx` | Hybrid app state: Supabase auth/cloud sync when configured, local demo/settings/import support otherwise |

## Supabase setup

If you want real separate accounts and cross-device sync:

1. Create a Supabase project.
2. In the Supabase SQL editor, run `supabase/schema.sql`.
3. Add these env vars in Netlify or a local `.env`:

```env
VITE_SUPABASE_URL=your_supabase_project_url
VITE_SUPABASE_ANON_KEY=your_supabase_anon_key
```

With Supabase configured, SimpleVit uses:
- `profiles` for the signed-in user's profile
- `daily_states` for per-day logs, water, nicotine, and notes
- browser `localStorage` only for demo mode, local settings, and optional one-time import into a cloud account

## Data model (localStorage)

`user`, `profile`, `days[YYYY-MM-DD] = { logs[], water, cigarettes, vapePuffs, snus, notes }`, `settings` — mirroring the
Users / Profiles / FoodLogs / DailyNutrition / Recommendations / NicotineLog tables from the brief.

## Deploy

See `DEPLOYMENT.md` for the release checklist. Netlify, Vercel, and generic static-host SPA routing files are included. Camera scanning requires a deployed HTTPS site; manual barcode entry remains available when camera access is unavailable.

> SimpleVit provides general nutrition guidance only and is not a substitute for professional medical advice.
