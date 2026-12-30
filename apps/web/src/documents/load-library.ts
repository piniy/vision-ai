import { z } from 'zod'

const librarySchema = z.array(
  z.object({
    id: z.string(),
    title: z.string(),
    publisher: z.string(),
    difference: z.string(),
    pages: z
      .array(z.object({ width: z.number().positive(), height: z.number().positive() }))
      .min(1),
    isReadable: z.boolean(),
  }),
)

export async function loadLibrary(signal: AbortSignal) {
  const response = await fetch('/documents/library.json', { signal })
  if (!response.ok) throw new Error(`Library HTTP ${response.status}`)
  return librarySchema.parse(await response.json())
}
