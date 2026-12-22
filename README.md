# ChipVit

Free, browser-based nutrition diary with optional donations. Open the app in a private browser profile. Data stays in that profile until cleared. Barcode searches send product codes to Open Food Facts.

## Development

From my-react-app run npm ci, npm test, npm run lint and npm run build. Use npm run dev for the local server. The production output is my-react-app/dist.

## Deployment

The web build disables cloud accounts. Existing Supabase data is separate. Browser deletion and exports do not operate on those records. Configure a public privacy contact and verify the notice before offering the service to users. Only use live, verified donation links in production. Never commit .env files.
