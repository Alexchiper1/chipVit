import { handleNutritionRequest } from './handler.js'

Deno.serve((request: Request) => handleNutritionRequest(request, {
  supabaseUrl: Deno.env.get('SUPABASE_URL'),
  anonKey: Deno.env.get('SUPABASE_ANON_KEY'),
  fdcKey: Deno.env.get('FDC_API_KEY'),
  allowedOrigin: Deno.env.get('APP_ORIGIN'),
}))
