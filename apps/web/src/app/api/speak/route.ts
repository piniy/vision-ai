import { z } from 'zod'
import { speak } from '../../../server/speech'

const requestSchema = z.object({ text: z.string().trim().min(1).max(500) })

export async function POST(request: Request) {
  const parsed = requestSchema.safeParse(await request.json().catch(() => null))
  if (!parsed.success) return new Response('Permintaan tidak valid.', { status: 400 })
  try {
    return new Response(await speak(parsed.data.text), {
      headers: { 'Content-Type': 'audio/wav', 'Cache-Control': 'no-store' },
    })
  } catch (error) {
    // The sentence is private, so only the kind of failure is logged.
    console.error(`Vision AI speak: ${error instanceof Error ? error.message : 'unknown error'}`)
    return new Response('Suara tidak bisa dibuat.', { status: 502 })
  }
}
