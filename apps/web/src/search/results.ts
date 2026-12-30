import { z } from 'zod'
import type { Source } from '../chat/blocks.ts'
import { locateQuote } from '../chat/quotes.ts'

// Tavily advises short queries, and the whole query must fit the approval screen.
export const maxQueryChars = 300
const maxResults = 5
const maxContentChars = 1_600
const maxShownQuoteChars = 400

const responseSchema = z.object({
  results: z.array(z.object({ title: z.string(), url: z.string(), content: z.string() })),
})
export type WebResult = { title: string; url: string; site: string; content: string }

export function readResults(value: unknown): WebResult[] {
  return responseSchema
    .parse(value)
    .results.flatMap(({ title, url, content }) => {
      const address = URL.canParse(url) ? new URL(url) : null
      if (!address || !/^https?:$/.test(address.protocol) || !content.trim()) return []
      const site = address.hostname.replace(/^www\./, '')
      return [
        { title: title.trim() || site, url, site, content: content.slice(0, maxContentChars) },
      ]
    })
    .slice(0, maxResults)
}

// Names a website only when the quoted sentence is really in the text it returned.
export function webSource(quote: string, number: number, results: readonly WebResult[]): Source {
  const found = locateQuote(
    quote,
    number,
    results.map(({ content }) => content),
  )
  if (typeof found === 'string') return found
  const { title, url, site } = results[found - 1]
  return { title, url, site, quote: quote.trim().slice(0, maxShownQuoteChars) }
}
