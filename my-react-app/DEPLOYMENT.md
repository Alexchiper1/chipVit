# ChipVit browser diary

This release stores a single adult diary in this browser profile. No sign-in, cloud sync, USDA gateway or cloud account removal is available. Legacy data stays separate. Earlier cloud setup instructions below are historical and do not enable these features. Do not replace an active cloud service without arranging access for existing users.

Build with npm ci and npm run build. Publish dist using the root hosting configuration. Set VITE_PUBLIC_PRIVACY_EMAIL to a monitored public address and confirm operator identity, hosting log retention, processors and international transfers in the notice before public use. VITE_DONATION_2_URL, VITE_DONATION_5_URL and VITE_DONATION_10_URL are optional live checkout URLs. Verify headers, barcode camera, export and withdrawal on the deployed site.

## Historical implementation notes

# ChipVit deployment checklist

## 1. Configure production services

Create a production Supabase project, then run `supabase/schema.sql` in its SQL editor. Add these variables to the hosting provider:

```env
VITE_SUPABASE_URL=https://your-project.supabase.co
VITE_SUPABASE_ANON_KEY=your_publishable_anon_key
```

Deploy `supabase/functions/nutrition` to the same Supabase project. Set the function's server-only `FDC_API_KEY` secret and `APP_ORIGIN` to the exact app origin (scheme + host + port, no trailing slash). The function verifies the signed-in session before calling USDA. For local testing, set APP_ORIGIN to the local development origin. Never use a service-role key in the browser.

Remove the old `VITE_FDC_API_KEY` from hosting configuration and rotate it if it was previously published. Vite now exposes only the listed public settings. Without the deployed gateway and an authenticated session, the app uses clearly labelled offline estimates; Open Food Facts barcode lookup still works independently. The gateway handler is unit tested locally; edge deployment, provider quota/rate limits and production auth must be verified before release.

Optional Support page variables:

```env
VITE_SUPPORT_EMAIL=hello@simplevit.app
VITE_DONATION_2_URL=your_2_euro_payment_link
VITE_DONATION_5_URL=your_5_euro_payment_link
VITE_DONATION_10_URL=your_10_euro_payment_link
```

Set at least one live HTTPS donation URL to enable donations. Stripe test links only appear in development. Reports are free.

In Supabase Authentication URL Configuration, set the Site URL to the production HTTPS URL and add the same origin to Redirect URLs. Keep Row Level Security enabled; the included schema limits profiles and daily records to their signed-in owner.

Do not deploy without the two Supabase variables. Without them the app intentionally falls back to browser-only demo storage, which is not a production account system.

## 2. Deploy

The repository includes:

- `netlify.toml` for Netlify.
- `vercel.json` for Vercel.
- `public/_redirects` for static hosts that support Netlify-style SPA redirects.

Both hosted configurations include SPA routing, security headers, and permission for same-origin camera access. The barcode camera needs HTTPS and user permission. Manual barcode entry works without camera access.

## 3. Verify before release

From `my-react-app` run:

```bash
npm install
npm test
npm run lint
npm run build
```

On the deployed site verify:

1. Create and confirm a real account, then sign out and back in.
2. Complete the profile and confirm it survives refresh and a second device.
3. Log `100g chicken breast, caesar salad and sweet potato`; change one amount and confirm totals recalculate.
4. Scan a known packaged-food barcode on a real phone and also test manual barcode entry.
5. Add a custom exclusion such as `I am cutting out chicken and lettuce`; confirm neither appears in recommendations.
6. Test halal, kosher, vegetarian, allergy, and custom medical/profile editing paths.
7. Check dashboard, history, profile editing, and bottom navigation at 320px, 375px, 768px, and desktop widths.

Nutrition data is not guaranteed to contain every micronutrient. SimpleVit preserves missing values instead of inventing them, labels the data source, and uses the local food database only as a clearly marked fallback.
