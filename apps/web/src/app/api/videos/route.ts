import { searchYouTube } from '../../../server/youtube-search'
import { videoRequestSchema } from '../../../videos/youtube'

export async function POST(request: Request) {
  const parsed = videoRequestSchema.safeParse(await request.json().catch(() => null))
  if (!parsed.success) return new Response('Permintaan tidak valid.', { status: 400 })
  if (!process.env.YOUTUBE_API_KEY) {
    console.error('Vision AI video: YOUTUBE_API_KEY belum diisi')
    return new Response('Pencarian video belum diatur.', { status: 503 })
  }
  try {
    const results = await searchYouTube(parsed.data.query, request.signal)
    return Response.json({ results }, { headers: { 'Cache-Control': 'no-store' } })
  } catch (error) {
    // Network errors can hold the address with the query, so only our own message is logged.
    const isStatus = error instanceof Error && error.message.startsWith('YouTube ')
    if (!request.signal.aborted)
      console.error(`Vision AI video: ${isStatus ? error.message : 'permintaan gagal'}`)
    return new Response('Pencarian video gagal.', { status: 502 })
  }
}
