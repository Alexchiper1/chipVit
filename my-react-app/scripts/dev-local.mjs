// Explicit, isolated demo mode; never rewrite .env or delete cloud session data.
process.env.VITE_SUPABASE_URL = ''
process.env.VITE_SUPABASE_ANON_KEY = ''
const { createServer } = await import('vite')
const server = await createServer({ server: { host: '127.0.0.1', port: 5174, strictPort: true } })
await server.listen()
console.log('\nChipLifer local demo: browser-only storage, no cloud account or sync. Use sample details.\n')
server.printUrls()
