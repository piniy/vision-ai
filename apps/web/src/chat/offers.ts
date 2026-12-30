import { z } from 'zod'
import type { Passage } from '../documents/evidence.ts'
import type { Video } from '../videos/videos.ts'
import { writtenBlocks, type Block } from './blocks.ts'
import { containsWords, locateQuote } from './quotes.ts'

const maxReasonChars = 160
const maxQuoteChars = 240
const reason = z.string().describe('Satu kalimat pendek: apa gunanya untuk pertanyaan ini')

// The model points at something by its number. It never writes an address, an id or a page.
const videoPick = z
  .object({ type: z.literal('video'), number: z.number().int().describe('Nomor video'), reason })
  .describe('Satu video dari daftar video yang diberikan.')
const documentPick = z
  .object({
    type: z.literal('document'),
    number: z.number().int().describe('Nomor kutipan'),
    quote: z.string().describe('Satu kalimat pendek yang disalin persis dari kutipan itu'),
    reason,
  })
  .describe('Satu halaman PDF dari kutipan yang diberikan.')
export const clarifyDraft = z
  .object({
    type: z.literal('clarify'),
    question: z.string().describe('Pertanyaan singkat, misalnya "Maksudmu yang mana?"'),
    options: z.array(
      z.object({
        label: z.string().describe('Paling banyak empat kata'),
        refers: z.string().describe('Kata yang disalin persis dari konteks untuk hal ini'),
        ask: z.string().describe('Pertanyaan pengguna yang sudah diperjelas'),
      }),
    ),
  })
  .describe('Dua sampai empat hal dalam konteks yang mungkin dimaksud pengguna.')

// What the model may use in one answer. `context` is what the user has already seen.
export type Offers = {
  videos: readonly Video[]
  passages: readonly Passage[]
  context: readonly string[]
}

// Offers a component only when there is something real to put in it.
export function draftSchema({ videos, passages, context }: Offers) {
  return z.union([
    ...writtenBlocks,
    ...(videos.length > 0 ? [videoPick] : []),
    ...(passages.length > 0 ? [documentPick] : []),
    ...(context.length > 0 ? [clarifyDraft] : []),
  ])
}
export type Draft = z.infer<ReturnType<typeof draftSchema>>

// Null when the model pointed at something that was never offered.
export function resolveDraft(draft: Draft, offers: Offers): Block | null {
  switch (draft.type) {
    case 'video': {
      const video = offers.videos[draft.number - 1]
      return video ? { type: 'video', video, reason: short(draft.reason, maxReasonChars) } : null
    }
    case 'document': {
      const passage = offers.passages[draft.number - 1]
      if (!passage) return null
      const { id, title, publisher, page, text } = passage
      const isProven = locateQuote(draft.quote, 1, [text]) === 1
      return {
        type: 'document',
        id,
        title,
        publisher,
        page,
        quote: isProven ? short(draft.quote, maxQuoteChars) : '',
        reason: short(draft.reason, maxReasonChars),
      }
    }
    case 'clarify':
      return groundedClarify(draft, offers.context)
    default:
      return draft
  }
}

// Drops meanings that the context does not contain, instead of filling the screen with guesses.
export function groundedClarify(
  { question, options }: z.infer<typeof clarifyDraft>,
  context: readonly string[],
): Block {
  const grounded = options
    .filter(({ refers }) => context.some((text) => containsWords(text, refers)))
    .map(({ label, ask }) => ({ label, ask }))
  if (grounded.length > 0) return { type: 'clarify', question, options: grounded }
  const body = 'Maksud pertanyaanmu belum jelas. Tulis lagi dengan menyebut halnya.'
  return { type: 'text', title: question, body }
}

// Cards do not scroll, so a text that is too long is left out instead of cut in the middle.
function short(text: string, maxChars: number) {
  const trimmed = text.trim().replace(/\s+/g, ' ')
  return trimmed.length <= maxChars ? trimmed : ''
}
