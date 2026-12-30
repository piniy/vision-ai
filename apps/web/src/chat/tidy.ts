import { z } from 'zod'

// Longer text would not fit the screen as one readable suggestion.
export const maxTidyChars = 300
const maxSentences = 3

export const tidyRequestSchema = z.object({ draft: z.string().trim().min(1).max(maxTidyChars) })
export const tidyResultSchema = z.object({
  sentences: z.array(z.string()).describe('Satu sampai tiga susunan kalimat yang berbeda'),
})

// Model servers may ignore limits in a schema, so they are applied to what comes back.
export function usefulSentences(draft: string, sentences: readonly string[]): string[] {
  const cleaned = sentences.map((sentence) => sentence.trim().replace(/\s+/g, ' '))
  return [...new Set(cleaned)]
    .filter((sentence) => sentence && sentence !== draft && sentence.length <= maxTidyChars)
    .slice(0, maxSentences)
}

export async function tidy(draft: string, signal: AbortSignal): Promise<string[]> {
  const response = await fetch('/api/tidy', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ draft }),
    signal,
  })
  if (!response.ok) throw new Error(`Tidy HTTP ${response.status}`)
  return tidyResultSchema.parse(await response.json()).sentences
}
