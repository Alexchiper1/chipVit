// No diary/profile data is accepted. The gateway only receives a food query or ID.
export async function handleNutritionRequest(request, config, fetcher = fetch) {
  const cors = {
    'Access-Control-Allow-Origin': config.allowedOrigin || '',
    'Access-Control-Allow-Headers': 'authorization, apikey, content-type',
    'Access-Control-Allow-Methods': 'GET, OPTIONS',
    'Vary': 'Origin',
  }
  const reply = (status, body) => new Response(JSON.stringify(body), { status, headers: { ...cors, 'Content-Type': 'application/json', 'Cache-Control': 'no-store' } })
  if (!config.allowedOrigin || request.headers.get('Origin') !== config.allowedOrigin) return reply(403, { error: 'Origin not allowed' })
  if (request.method === 'OPTIONS') return new Response(null, { status: 204, headers: cors })
  if (request.method !== 'GET') return reply(405, { error: 'Method not allowed' })
  if (!config.supabaseUrl || !config.anonKey || !config.fdcKey) return reply(503, { error: 'Nutrition service unavailable' })
  const authorization = request.headers.get('Authorization') || ''
  if (!/^Bearer \S+$/.test(authorization)) return reply(401, { error: 'Sign in to search USDA' })
  const params = new URL(request.url).searchParams
  const query = params.get('query')?.trim()
  const id = params.get('fdcId')
  if ((query && id) || (!query && !id) || (query && query.length > 160) || (id && !/^\d{1,12}$/.test(id))) return reply(400, { error: 'Provide a food query or valid food ID' })
  try {
    const auth = await fetcher(`${config.supabaseUrl}/auth/v1/user`, {
      headers: { Authorization: authorization, apikey: config.anonKey }, signal: AbortSignal.timeout(8000),
    })
    if (!auth.ok || !(await auth.json()).id) return reply(401, { error: 'Session expired' })
    const upstream = new URL(`https://api.nal.usda.gov/fdc/v1/${id ? `food/${id}` : 'foods/search'}`)
    upstream.searchParams.set('api_key', config.fdcKey)
    if (query) { upstream.searchParams.set('query', query); upstream.searchParams.set('pageSize', '25') }
    const response = await fetcher(upstream, { signal: AbortSignal.timeout(10000) })
    if (!response.ok) return reply(response.status === 429 ? 429 : 502, { error: 'Food provider unavailable' })
    return reply(200, await response.json())
  } catch {
    return reply(502, { error: 'Food lookup failed' })
  }
}
