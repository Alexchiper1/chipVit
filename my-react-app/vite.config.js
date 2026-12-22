import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'

// https://vite.dev/config/
export default defineConfig({
  // Only intentionally public configuration can enter the client bundle.
  // Legacy VITE_FDC_API_KEY values in existing .env files must never be exposed.
  envPrefix: [
    'VITE_PUBLIC_PRIVACY_EMAIL',
    'VITE_DONATION_2_URL', 'VITE_DONATION_5_URL', 'VITE_DONATION_10_URL',
  ],
  // Keep legacy production Supabase settings out of the browser diary.
  define: {
    'import.meta.env.VITE_SUPABASE_URL': 'undefined',
    'import.meta.env.VITE_SUPABASE_ANON_KEY': 'undefined',
  },
  plugins: [react()],
})
