const MODEL = '@cf/ibm-granite/granite-4.0-h-micro'
const WINDOW_MS = 60_000
const MAX_REQUESTS = 6
const requestLog = new Map()

function json(body, status = 200) {
  return new Response(JSON.stringify(body), {status, headers: {'content-type': 'application/json; charset=utf-8', 'cache-control': 'no-store'}})
}

function clientKey(request) {
  return request.headers.get('CF-Connecting-IP') || request.headers.get('x-forwarded-for')?.split(',')[0]?.trim() || 'unknown'
}

function allowed(request) {
  const now = Date.now()
  const key = clientKey(request)
  const recent = (requestLog.get(key) || []).filter(timestamp => now - timestamp < WINDOW_MS)
  if (recent.length >= MAX_REQUESTS) return false
  recent.push(now)
  requestLog.set(key, recent)
  return true
}

function relevantProducts(products, question) {
  const terms = question.toLowerCase().split(/[^a-z0-9]+/).filter(term => term.length > 2)
  const scored = products.map(product => {
    const text = JSON.stringify(product).toLowerCase()
    return {product, score: terms.reduce((sum, term) => sum + (text.includes(term) ? 1 : 0), 0)}
  }).filter(item => item.score > 0).sort((a, b) => b.score - a.score || a.product.name.localeCompare(b.product.name))
  return (scored.length ? scored : products.slice(0, 8)).slice(0, 12).map(item => item.product)
}

export async function onRequestPost({request, env}) {
  if (!allowed(request)) return json({error: 'Too many questions. Please wait a minute and try again.'}, 429)
  if (!env.AI) return json({error: 'The AI advisor is not configured for this deployment yet.'}, 503)
  let body
  try { body = await request.json() } catch { return json({error: 'Send a JSON question.'}, 400) }
  const question = typeof body?.question === 'string' ? body.question.trim() : ''
  if (!question || question.length > 800) return json({error: 'Ask a question between 1 and 800 characters.'}, 400)

  let catalog
  try {
    const asset = await env.ASSETS.fetch(new URL('/data/ai-catalog.json', request.url))
    if (!asset.ok) throw new Error('catalog asset unavailable')
    catalog = await asset.json()
  } catch { return json({error: 'The product catalog is temporarily unavailable.'}, 503) }

  const context = relevantProducts(catalog.products || [], question)
  const systemPrompt = [
    'You are the Build by Task PC build advisor.',
    'Never invent prices, FPS, compatibility, availability, benchmarks, or specifications.',
    'If the context does not contain a fact, say that it is unknown and tell the user what exact manufacturer detail to check.',
    'Use concise plain English. Mention when a result is a planning suggestion rather than verified compatibility.'
  ].join('\n\n')
  const userPrompt = [
    `User question: ${question}`,
    `Catalog context: ${JSON.stringify(context)}`
  ].join('\n\n')

  try {
    const result = await env.AI.run(MODEL, {
      messages: [
        {role: 'system', content: systemPrompt},
        {role: 'user', content: userPrompt}
      ],
      max_tokens: 450,
      temperature: 0.2
    })
    const answer = [result?.response, result?.choices?.[0]?.message?.content, result?.choices?.[0]?.text]
      .find(value => typeof value === 'string' && value.trim())?.trim() || ''
    if (!answer) return json({error: 'The AI service returned no answer.'}, 502)
    return json({answer, model: MODEL, contextCount: context.length})
  } catch (error) {
    console.error('build-advisor inference failed', error instanceof Error ? error.message : 'unknown error')
    return json({error: 'The AI service could not answer right now.'}, 502)
  }
}
