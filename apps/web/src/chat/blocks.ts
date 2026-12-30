import { z } from 'zod'
import { videoSchema } from '../videos/youtube.ts'
import { paginate } from './paginate.ts'

const text = z.string()
// The blocks that the model writes by itself.
export const writtenBlocks = [
  z
    .object({ type: z.literal('text'), title: text, body: text })
    .describe('Penjelasan singkat. Dipakai untuk inti jawaban.'),
  z
    .object({ type: z.literal('steps'), title: text, steps: z.array(text) })
    .describe('Urutan kejadian atau cara melakukan sesuatu.'),
  z
    .object({
      type: z.literal('points'),
      title: text,
      points: z.array(z.object({ name: text, detail: text })),
    })
    .describe('Beberapa hal setara yang masing-masing punya nama.'),
  z
    .object({
      type: z.literal('comparison'),
      title: text,
      first: text.describe('Nama hal pertama'),
      second: text.describe('Nama hal kedua'),
      rows: z.array(z.object({ aspect: text, first: text, second: text })),
    })
    .describe('Perbedaan tepat dua hal.'),
  z
    .object({
      type: z.literal('choices'),
      question: text,
      options: z.array(
        z.object({
          label: text.describe('Paling banyak empat kata'),
          ask: text.describe('Pertanyaan lengkap yang dikirim bila dipilih'),
        }),
      ),
    })
    .describe('Dua atau tiga pilihan pertanyaan berikutnya, atau klarifikasi maksud pengguna.'),
] as const
export const followUpsSchema = z.object({
  options: z
    .array(
      z.object({
        label: text.describe('Paling banyak empat kata'),
        ask: text.describe('Pertanyaan lengkap yang dikirim bila dipilih'),
      }),
    )
    .min(1)
    .describe('Tiga pertanyaan lanjutan yang berbeda'),
})
// A plain union, because it becomes `anyOf`, which more model servers accept than `oneOf`.
// The last three are completed by the server from what the app really has. See offers.ts.
export const blockSchema = z.union([
  ...writtenBlocks,
  z.object({ type: z.literal('video'), video: videoSchema, reason: text }),
  z.object({
    type: z.literal('document'),
    id: text,
    title: text,
    publisher: text,
    page: z.number().int().positive(),
    // Empty when the sentence was not found on the page.
    quote: text,
    reason: text,
  }),
  z.object({
    type: z.literal('clarify'),
    question: text,
    options: z.array(z.object({ label: text, ask: text })),
  }),
])

// Set by the server, never by the model: the PDF page or website where the quote was found, or why
// there is none.
const webSourceSchema = z.object({ title: text, url: text, site: text, quote: text })
export type WebSource = z.infer<typeof webSourceSchema>
export const sourceSchema = z.union([
  z.number().int().positive(),
  webSourceSchema,
  z.enum(['general', 'unverified']),
])
export type Source = z.infer<typeof sourceSchema>
export type Block = z.infer<typeof blockSchema> & { source?: Source }
type Selectable = Extract<Block, { type: 'choices' | 'clarify' }>
// The part of a block that fits one screen. `start` keeps step numbers continuous.
export type Page = { block: Block; start: number }

const pageChars = 320
const maxTitleChars = 80
const maxItemChars = 160
const maxItems = 4
const maxLabelChars = 40
const maxQuestionChars = 200
const maxClarifyOptions = 4
// Up stays free for going back.
const clarifyOptionsPerPage = 2

// Blocks that a short glance acts on. On all others the eyes are reading.
export function offersGlances(block: Block | undefined) {
  return block !== undefined && ['choices', 'clarify', 'video', 'document'].includes(block.type)
}

// Reading has no scroll, so whatever does not fit its component becomes plain text pages.
export function pagesOf(block: Block): Page[] {
  switch (block.type) {
    case 'text':
      if (block.title.length > maxTitleChars) break
      return paginate(block.body, pageChars).map((body) => ({
        block: { ...block, body },
        start: 0,
      }))
    case 'steps':
      if (!fits(block.title, block.steps)) break
      return group(block.steps, (step) => step.length).map(({ items, start }) => ({
        block: { ...block, steps: items },
        start,
      }))
    case 'points':
      if (!fits(block.title, block.points.map(pointText))) break
      return group(block.points, (point) => pointText(point).length).map(({ items, start }) => ({
        block: { ...block, points: items },
        start,
      }))
    case 'comparison': {
      const cells = block.rows.flatMap((row) => [row.aspect, row.first, row.second])
      if (!fits(block.title, cells) || block.first.length + block.second.length > maxTitleChars)
        break
      return group(block.rows, (row) => Math.max(row.first.length, row.second.length) * 2).map(
        ({ items, start }) => ({ block: { ...block, rows: items }, start }),
      )
    }
    case 'choices':
      if (!isSelectable(block)) break
      return [{ block, start: 0 }]
    case 'clarify': {
      if (!isSelectable(block, maxClarifyOptions)) break
      const pages: Page[] = []
      for (let start = 0; start < block.options.length; start += clarifyOptionsPerPage) {
        const options = block.options.slice(start, start + clarifyOptionsPerPage)
        pages.push({ block: { ...block, options }, start })
      }
      return pages
    }
    case 'video':
    case 'document':
      return [{ block, start: 0 }]
  }
  const body = blockText(block)
  return paginate(body, pageChars).map((part) => ({
    block: { type: 'text', title: '', body: part, source: block.source },
    start: 0,
  }))
}

export function blockText(block: Block): string {
  switch (block.type) {
    case 'text':
      return lines(block.title, block.body)
    case 'steps':
      return lines(block.title, ...block.steps.map((step, index) => `${index + 1}. ${step}`))
    case 'points':
      return lines(block.title, ...block.points.map(pointText))
    case 'comparison':
      return lines(
        block.title,
        ...block.rows.map(
          (row) => `${row.aspect}. ${block.first}: ${row.first}. ${block.second}: ${row.second}.`,
        ),
      )
    case 'video':
      return lines(`Video: ${block.video.title}`, block.reason)
    case 'document':
      return lines(`PDF: ${block.title}, halaman ${block.page}`, block.quote, block.reason)
    case 'choices':
    case 'clarify':
      return lines(block.question, ...block.options.map((option) => option.ask))
  }
}

// Null when no suggested question fits its card.
export function followUpChoices(options: z.infer<typeof followUpsSchema>['options']): Block | null {
  const question = 'Mau lanjut ke mana?'
  const fitting = options.filter(
    (option, index) =>
      isSelectable({ type: 'choices', question, options: [option] }) &&
      options.findIndex(({ ask }) => ask === option.ask) === index,
  )
  return fitting.length > 0 ? { type: 'choices', question, options: fitting.slice(0, 3) } : null
}

function isSelectable({ question, options }: Selectable, maxOptions = 3) {
  return (
    question.length <= maxQuestionChars &&
    options.length >= 1 &&
    options.length <= maxOptions &&
    options.every(
      ({ label, ask }) =>
        label.trim() &&
        label.length <= maxLabelChars &&
        ask.trim() &&
        ask.length <= maxQuestionChars,
    )
  )
}

function fits(title: string, items: string[]) {
  return title.length <= maxTitleChars && items.every((item) => item.length <= maxItemChars)
}

function group<Item>(items: Item[], size: (item: Item) => number) {
  const groups: { items: Item[]; start: number }[] = []
  let used = 0
  for (const [index, item] of items.entries()) {
    const last = groups.at(-1)
    if (last && last.items.length < maxItems && used + size(item) <= pageChars) {
      last.items.push(item)
      used += size(item)
    } else {
      groups.push({ items: [item], start: index })
      used = size(item)
    }
  }
  return groups
}

function pointText({ name, detail }: { name: string; detail: string }) {
  return `${name}: ${detail}`
}

function lines(...parts: string[]) {
  return parts.filter((part) => part.trim()).join('\n')
}
