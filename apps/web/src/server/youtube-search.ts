import { readVideoIds, readVideos } from '../videos/youtube'

// Sends exactly the approved query. One search of the daily 100, plus one ordinary unit.
export async function searchYouTube(query: string, signal: AbortSignal) {
  const found = await read(
    'search',
    {
      part: 'snippet',
      type: 'video',
      q: query,
      maxResults: '5',
      videoEmbeddable: 'true',
      videoSyndicated: 'true',
      relevanceLanguage: 'id',
      regionCode: 'ID',
    },
    signal,
  )
  const ids = readVideoIds(found)
  if (ids.length === 0) return []
  // Search results have no length and escape their titles as HTML.
  const details = { part: 'snippet,contentDetails,status', id: ids.join(',') }
  return readVideos(await read('videos', details, signal), ids)
}

async function read(path: string, params: Record<string, string>, signal: AbortSignal) {
  const base = process.env.YOUTUBE_API_URL || 'https://www.googleapis.com/youtube/v3'
  const response = await fetch(`${base}/${path}?${new URLSearchParams(params)}`, {
    headers: { 'X-goog-api-key': process.env.YOUTUBE_API_KEY ?? '' },
    signal: AbortSignal.any([signal, AbortSignal.timeout(15_000)]),
    cache: 'no-store',
  })
  if (!response.ok) throw new Error(`YouTube ${path} HTTP ${response.status}`)
  return response.json() as Promise<unknown>
}
