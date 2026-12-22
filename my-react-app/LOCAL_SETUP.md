# Run ChipVit on Windows

The existing application is in `C:\SimpleVit\Cursor-Hackathon\my-react-app`.

1. Open PowerShell or Windows Terminal.
2. Run:

```powershell
cd C:\SimpleVit\Cursor-Hackathon\my-react-app
npm install
npm run dev
```

3. Open the Local URL printed in the terminal, usually `http://localhost:5173`.
4. Keep that terminal running. Stop the server with Ctrl+C.

Node.js and npm are already installed on this computer (Node 22.20.0, npm 10.9.3 at verification). For another computer, use Node 22.12 or newer to meet this project's Vite requirement. `node --version` and `npm --version` check the installation. If PowerShell blocks `npm.ps1`, use `npm.cmd install` and `npm.cmd run dev` without changing the execution policy.

`npm install` is needed the first time, and when dependencies change. For normal use, just run `npm run dev` from the application directory. If port 5173 is busy, open the alternate Local URL printed by Vite.

## Accounts and nutrition providers

If the console shows `ERR_NAME_NOT_RESOLVED` for your Supabase URL, the browser cannot resolve that server's hostname. Cloud sign-in cannot work until the project URL/DNS is fixed. React's DevTools suggestion is informational and unrelated.

For an explicitly separate local demo, run:

```powershell
npm run dev:local
```

Open `http://127.0.0.1:5174`. This mode does not connect to Supabase, modify `.env`, or delete a cloud session. It uses browser-only demo data on a separate origin; use sample details, not a real password. Stop it with Ctrl+C. If that port is already running, use that existing demo or stop it before starting another.

For real accounts, open your active Supabase project's dashboard and copy its Project URL and publishable/anon key to the existing `.env` variables below. Never use a service-role key. Restart `npm run dev` after changing `.env`. Do not create a replacement project if you need existing cloud data; first verify the original project and its status.

Keep the existing `.env` file. Do not replace it with `.env.example` if you have already configured your account services.

Supabase authentication and cloud storage require `VITE_SUPABASE_URL` and `VITE_SUPABASE_ANON_KEY`. Without them the app runs as a local demo; use sample details because its form does not provide real account authentication. USDA lookup requires the server-side gateway described in `DEPLOYMENT.md`. Its private API key must never be added as a `VITE_*` variable. Offline food estimates and public barcode lookup remain available independently.

## Build and check

```powershell
npm run lint
npm test
npm run build
npm run preview
```

`preview` serves the last production build, usually on port 4173. Open its printed URL.

## Brand files

* `public/favicon.svg`: scalable app symbol used by the interface.
* `public/chiplifer-logo.svg` and `.png`: standalone logo with wordmark.
* Browser, Apple touch and install icons are generated PNG versions of the symbol.
* Palette: deep indigo `#102943`, violet `#694BD2`, mint `#A5F3CE`, pale lavender `#F8F7FC`.
