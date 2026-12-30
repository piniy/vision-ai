import { useEffect, type Dispatch } from 'react'
import type { VideoAction, Videos } from './videos'
import { videoResultsSchema } from './youtube'

// Leaving the waiting screen aborts the search.
export function useVideoSearch(
  { searchId, query }: Videos,
  isSearching: boolean,
  dispatch: Dispatch<VideoAction>,
) {
  useEffect(() => {
    if (!isSearching) return
    const controller = new AbortController()
    search(query, controller.signal).then(
      (results) => dispatch({ type: 'videosFound', id: searchId, results }),
      () => {
        if (!controller.signal.aborted) dispatch({ type: 'videosFailed', id: searchId })
      },
    )
    return () => controller.abort()
  }, [isSearching, searchId, query, dispatch])
}

async function search(query: string, signal: AbortSignal) {
  const response = await fetch('/api/videos', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ query }),
    signal,
  })
  if (!response.ok) throw new Error(`Videos HTTP ${response.status}`)
  return videoResultsSchema.parse(await response.json()).results
}
