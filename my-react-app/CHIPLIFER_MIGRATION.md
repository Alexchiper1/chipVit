# SimpleVit → ChipLifer: audit and phased delivery

Audited 12 September 2026. This is an upgrade of the existing application. Repository inspection and local tests do not establish the state of a deployed database or production accounts. No production data has been inspected or changed.

## 1. What SimpleVit currently does

React 19, React Router 7, Vite 8, plain CSS, Supabase JS and ZXing. Node's test runner and Oxlint provide checks. Netlify/Vercel configurations serve a static SPA. There is no application backend, native mobile project, external LLM, background worker or push service in this repository.

| Routes / components | Existing behavior |
| --- | --- |
| `/`, `/auth`, `/setup` | Landing, Supabase email/password sign-in and four-stage profile setup; browser-only fallback when Supabase is absent |
| `/dashboard` | Calories, complete nutrient panel, water, nutrition score, deterministic summary, three-day nutrient reminder |
| `/log` | Plain-English food parsing, food matching, editable portions, mixed-meal ingredient builder, camera/manual barcode lookup, manual label entry, confirmation before logging |
| `/recommendations` | Deterministic scoring of local foods and meal combinations; dietary, religious and custom exclusions; nicotine weighting; saved ideas held in component state |
| `/history` | Month calendar, selected-day meals, recent days, nutrition trends and generated weekly text |
| `/nicotine` | Cigarette, vape-puff and snus counters plus supportive text |
| `/profile`, `/profile/edit`, `/dietary`, `/allergies`, `/religion`, `/medical` | Demographics, body measurements, exclusions, religious preferences and self-reported conditions |
| `/settings` | Theme, units, notification preferences, logout and local reset |
| `/support`, `/report` | Donation/payment/email links and printable nutrition report |
| `Layout`, `ui`, `Icon` | Responsive shell, bottom navigation, reusable cards/bars/wordmark, SVG icons |

`lib/ai.js` is ordinary deterministic JavaScript despite its name. It performs totals, analysis, food scoring and templated explanations. The existing food, parser, portion, exclusion, profile, report and theme systems are reusable.

## 2. Preserve

Keep the React application, existing routes, Supabase authentication, owner policies, profiles, day records, canonical nutrient keys, explicit saved values, barcode confirmation workflow, dietary exclusions, nicotine counters, history, reports and responsive components. Keep `simplevit_*` storage keys and existing service URLs during the rebrand. Never rewrite historical zeroes to null: old records do not contain enough provenance to decide whether those zeroes were real.

## 3. Problems found before implementation

* **Nutrition integrity:** totals backfill saved foods using fuzzy generic-name matches, convert remaining unknowns to zero and mark every nutrient available. Offline database defaults also convert absent data to zero. USDA results are merged with approximate local values. These invalidate coverage and low-intake reporting.
* **Units and identity:** USDA unit conversion falls through on unsupported units, flat search nutrient names are not handled, broad vitamin matching can overwrite the intended nutrient form, microgram values lose precision. Raw/cooked search qualifiers are removed. Volume-to-mass assumptions are not consistently disclosed.
* **UI honesty:** missing food macros render as zero; missing micros disappear; summaries imply a body-level deficit. History pads trends with invented “good” nutrients. Report totals for up to 14 logged days are compared against one day's targets.
* **Date/reminder behavior:** UTC date keys misgroup local days; three-day reminders accept empty days as low and ignore notification preferences. Weekly analysis uses the last seven logged days regardless of age.
* **Targets:** mixed reference values have no source/version/type metadata; condition selections alter numeric targets without clinical support; pregnancy/lactation are absent. A reference-target review is required before calling these evidence-based personalised recommendations.
* **Authentication/storage:** unconfigured “login” ignores passwords and is not account isolation. Cloud read errors are ignored; writes only log failures; concurrent day upserts can overwrite one another. Local import can overwrite cloud days. Settings and custom foods are device-wide. Account deletion/export and persistent sync-failure recovery are absent. RLS exists in the SQL file but must be verified on deployment with two accounts.
* **API/security:** `VITE_FDC_API_KEY` is bundled into the frontend. Replace with a server-only USDA gateway. Supabase's publishable/anon key is intentionally public and depends on RLS. The report's `paid=1` / localStorage unlock is not payment verification.
* **Incomplete UX:** History “See all” is a no-op; recommendation saves are transient; settings do not implement a notification scheduler. README references a demo button absent from Auth. Scanner cleanup has an async-unmount race.
* **Missing modules:** supplements, health imports, steps, workouts, sleep, timetable/calendar, study, reading, custom habits/goals, life timeline/score, contextual coach/chat and briefing delivery are not implemented.

Baseline: 10 tests pass; lint passes; build passes with a bundle-size warning. These tests do not validate real auth, camera hardware, provider responses or RLS.

## 4. Existing database architecture

`supabase/schema.sql` defines only two public tables, linked to Supabase `auth.users` by cascading owner FKs:

* `profiles`: UUID `id` (owner/PK), email/name, age/gender/height/weight, JSON diet/allergy/condition selections and custom text, timestamps.
* `daily_states`: UUID PK, `user_id`, `day` DATE with unique `(user_id, day)`, JSONB `logs`, water in litres, cigarette/vape/snus counts, notes, timestamps.

Both have update triggers and authenticated owner-only select/insert/update policies; daily states also permit owner deletion. Foods and nutrient snapshots live inside `daily_states.logs`, not separate food tables. Local mode mirrors this as `days[YYYY-MM-DD]` under `simplevit_state_v1`. Settings and food caches use separate browser keys. Do not create duplicate meal/water/nicotine tables without an explicit backfill and cutover design.

## 5. Existing nutrition/barcode sources

* USDA FoodData Central search/details when configured: structured per-100g values. [Official API guide](https://fdc.nal.usda.gov/api-guide/).
* Open Food Facts product API for EAN/UPC scans, with brand/ingredients/allergen tags and nutriments. Community product data is not automatically verified manufacturer data.
* `data/foodDatabase.js`: expanded approximate offline catalogue, also used for recommendations. `data/foods.js` is a legacy mock catalogue/parser. Neither has adequate per-entry authoritative citations.
* Manual product label entry; values are user entered, not independently verified. Barcode lookup checks custom products first.
* No photo recognition, label OCR or AI food estimation service exists.

Target hierarchy: verified label → manufacturer → authoritative database → barcode database → generic estimate → explicitly confirmed AI estimate. Record source, identifier, retrieval time, serving mass/basis, confidence category and per-nutrient coverage. Do not attach invented numeric confidence. Missing must remain null; a partial total must include known-item counts.

## 6. ChipLifer architecture

Reuse the current app/store and introduce small domain services. Pure calculations accept explicit time and data; rules generate typed candidates; ranking uses urgency, goals, available time, recovery and prior actions. Persist completed/dismissed/snoozed state before notifications. LLM wording is an optional final step receiving only approved aggregates and selected actions; numbers come from code.

Add owner-scoped domain tables incrementally: supplement definitions/logs, activity/sleep records, timetable, study/reading, habits/goals, recommendation feedback and consent/preferences. New rows have owner FKs, RLS, validation, UTC timestamps plus timezone/local-day metadata. Imports use unique `(user_id, provider, external_id)` plus provider revision/deletion handling, incremental cursors and source-priority overlap resolution. Retry identical imports without double counting.

HealthKit and Health Connect require native platform integration around the existing web app, not a browser “connect” simulation. Design an adapter with availability, granular authorization, incremental reads and disconnect; support manual entry when unavailable. [Apple authorization](https://developer.apple.com/documentation/healthkit/authorizing-access-to-health-data), [Android setup](https://developer.android.com/health-and-fitness/health-connect/get-started). Calendar access is read-only unless separately authorized. Platform signing, entitlements, real-device testing and provider deployment remain external prerequisites.

## 7. Delivery plan and acceptance gates

| Phase | Scope | Acceptance gate |
| --- | --- | --- |
| 0 | Audit, preservation rules, baseline, schema map | This document and baseline checks |
| 1 | ChipLifer wordmark/copy/metadata; integrity fixes | Existing routes work; history untouched; null/zero, serving, conversion, local date tests pass |
| 2 | Nutrition hardening | Server USDA proxy, source precedence/identity, complete label editor, target reference registry with RDA/AI/UL/app-goal distinctions; clinician-reviewed condition guidance; authenticated cloud CRUD/error handling; regression fixtures |
| 3 | Water and supplements | Timestamped additions preserving legacy litre totals; adjustable units/goals; recurring supplement schedules and taken logs; separate food/supplement totals; form-specific upper-limit rules and tests |
| 4 | Health, activity, steps, sleep | Native adapters and consent, idempotent imports/edits/deletes, overlap handling, adjustable goals; DST/overnight sleep and weekly averages tested on devices |
| 5 | Timetable/calendar | Recurrence end dates, timezone/DST handling, event checklists/preparation, optional read sync and disconnect |
| 6 | Study, reading, habits, goals | Persisted subjects/deadlines/sessions, recoverable focus/Pomodoro timers, books/pages, custom schedules and goal progress |
| 7 | Recommendation engine and Today | Structured candidates + documented ranking; schedule/sleep dominate lower priorities; no recommendation from unavailable data; action buttons record outcomes |
| 8 | Notifications, adaptation, briefings | Category opt-in, quiet hours, cooldowns, snooze/dismiss/done, morning/college/evening/weekly views; no disabled or repeated delivery |
| 9 | Coach/chat, timeline, progress | Approved aggregate context, grounded questions/answers, chronological past-day inspection, real weekly comparisons, transparent motivational life score with missing-data coverage |
| 10 | Release validation | Two-account RLS tests, export/deletion, camera/OCR confirmation, responsive/accessibility checks, production auth/sync and native health smoke tests |

Each phase ships in reviewable changes. Use additive migrations, backup and restore rehearsal, dry-run row counts/checksums, compatibility reads, explicit idempotent backfills and a rollback path. No destructive renames or blanket historical recalculation. Do not apply a migration to an uninspected live schema.

## Current delivery boundary

This first change implements phase 1 and begins the nutrition work in phase 2. Remaining phases above are planned, not claimed as functional. No live schema migration or deployment is part of this change. Health integration, LLM chat, OCR, push delivery and verified payments require further implementation and configured services.

### Implemented in this change

* ChipLifer wordmark, visible copy and install/page metadata; existing routes, contacts, payment destinations and storage keys retained.
* Null-preserving daily totals with known-item counts and complete/partial flags. No fuzzy food backfill; no zero-filled fallback defaults; no mixing USDA nutrients with generic estimates. Existing saved snapshots are not rewritten.
* Mass conversions including g/mg/µg/μg/ug/mcg, USDA flat/detail payload support, unsupported units rejected, micronutrient precision preserved, explicit nutrient-form matching. Partial omega-3 components no longer imply a complete total.
* Full manual micronutrient editor, direct label-entry button, positive-serving validation, unknown values shown in food cards/panels, and scanner async cleanup.
* Local date keys, actual rolling seven-day trend window, empty/incomplete days excluded from low-intake signals, notification-off respected, no invented good trends.
* Report daily averages use eligible-day denominators and disclose coverage instead of comparing multi-day totals with daily goals. Existing app score calculation is disclosed and excludes incomplete nutrient totals.
* Removed automatic condition-specific numeric target changes. The remaining legacy targets are labelled as app goals; reference registry and comprehensive target review remain phase 2 work.
* Authenticated USDA Edge Function gateway and client public-env allowlist. Local demo authentication limitations are visible. USDA deployment/setup instructions are in DEPLOYMENT.md; gateway is not deployed by this change.

### Verification

21 automated tests pass, including the original food/exclusion tests. Oxlint passes. Production build passes with the existing >500 kB bundle warning. A build with a sentinel legacy USDA key confirms that key is absent from emitted JavaScript. `git diff --check` passes.

Browser smoke test on an isolated localhost origin with Supabase disabled: four-stage sample onboarding, navigation to manual food entry, complete micronutrient form, explicit 0 g protein versus missing carbs/fat, 50 g → 100 g serving change (100 → 200 kcal; 25 → 50 mg vitamin C), Add to Today, and persistence after refresh. Dashboard visually checked at 375 px width. These are local sample records, not production-account tests.

Not verified here: live Supabase RLS/auth/edge deployment, real camera hardware, native health integrations or deployed payment behavior. Remaining accuracy work includes per-nutrient provenance on historical mixed records, reference-form/label conventions (especially folate), density-aware volume conversion, source-aware search ranking, food citations and clinical target review. Remaining sync/security work from the audit is still open.
