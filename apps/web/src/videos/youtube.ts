import { z } from 'zod'
import { maxVideoQueryChars, type Video } from './videos.ts'

export const videoRequestSchema = z.object({
  query: z.string().trim().min(1).max(maxVideoQueryChars),
})
export const videoSchema = z.object({
  id: z.string().regex(/^[\w-]{11}$/),
  title: z.string(),
  channel: z.string(),
  seconds: z.number().nullable(),
  thumbnail: z.string(),
})
export const videoResultsSchema = z.object({ results: z.array(videoSchema) })

const searchSchema = z.object({
  items: z.array(z.object({ id: z.object({ videoId: z.string().optional() }) })),
})
const detailsSchema = z.object({
  items: z.array(
    z.object({
      id: z.string().regex(/^[\w-]{11}$/),
      snippet: z.object({ title: z.string(), channelTitle: z.string() }),
      contentDetails: z.object({ duration: z.string().optional() }),
      status: z.object({ embeddable: z.boolean() }),
    }),
  ),
})

export function readVideoIds(value: unknown): string[] {
  return searchSchema.parse(value).items.flatMap(({ id }) => id.videoId ?? [])
}

// Keeps the order of the search and drops videos that cannot play inside the app.
export function readVideos(value: unknown, ids: readonly string[]): Video[] {
  const { items } = detailsSchema.parse(value)
  return ids.flatMap((id) => {
    const item = items.find((candidate) => candidate.id === id)
    if (!item?.status.embeddable) return []
    return [
      {
        id,
        title: item.snippet.title,
        channel: item.snippet.channelTitle,
        seconds: secondsOf(item.contentDetails.duration ?? ''),
        thumbnail: `https://i.ytimg.com/vi/${id}/hqdefault.jpg`,
      },
    ]
  })
}

function secondsOf(duration: string): number | null {
  const parts = /^P(?:(\d+)D)?(?:T(?:(\d+)H)?(?:(\d+)M)?(?:(\d+)S)?)?$/.exec(duration)
  if (!parts) return null
  const [days, hours, minutes, seconds] = parts.slice(1).map((part) => Number(part ?? 0))
  return ((days * 24 + hours) * 60 + minutes) * 60 + seconds || null
}
