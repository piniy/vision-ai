import { readResults } from '../search/results'

// Sends exactly the approved query and nothing else about the user or an open document.
export async function searchWeb(query: string, signal: AbortSignal) {
  const response = await fetch(process.env.TAVILY_SEARCH_URL || 'https://api.tavily.com/search', {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      Authorization: `Bearer ${process.env.TAVILY_API_KEY}`,
    },
    body: JSON.stringify({
      query,
      // One credit per search. `advanced` costs two.
      search_depth: 'basic',
      max_results: 5,
    }),
    signal: AbortSignal.any([signal, AbortSignal.timeout(20_000)]),
    cache: 'no-store',
  })
  if (!response.ok) throw new Error(`Tavily HTTP ${response.status}`)
  return readResults(await response.json())
}
