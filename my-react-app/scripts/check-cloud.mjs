import { loadEnv } from 'vite'

const env = loadEnv('development', process.cwd(), 'VITE_')
const url = env.VITE_SUPABASE_URL
const key = env.VITE_SUPABASE_ANON_KEY
if (!url || !key) throw new Error('Supabase URL or public API key is not configured.')
if (new URL(url).hostname !== 'bfpvqvwgserhzfykxhau.supabase.co') throw new Error('Configured project differs from the project being diagnosed.')

for (const table of ['profiles', 'daily_states']) {
  // Ask for no rows. Never print keys, user records, or session tokens.
  try {
    const response = await fetch(`${url}/rest/v1/${table}?select=id&limit=0`, {
      headers: { apikey: key }, redirect: 'error', signal: AbortSignal.timeout(10000),
    })
    const body = await response.json().catch(() => ({}))
    console.log(JSON.stringify({ table, status: response.status, code: body.code || null, message: body.message || null }))
  } catch (error) {
    console.log(JSON.stringify({ table, error: 'Could not reach project', cause: error.cause?.code || error.name }))
    process.exitCode = 1
  }
}
