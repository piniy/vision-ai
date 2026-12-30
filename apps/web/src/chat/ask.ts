import { z } from 'zod'
import type { Video } from '../videos/videos'
import { blockSchema, sourceSchema, type Block } from './blocks'
import { maxTextChars, maxTurns, type ChatRequest } from './chat-request'

const answeredSchema = z.object({ source: sourceSchema.optional() })

// The server sends one JSON block per line.
export async function ask(
  { question, turns }: ChatRequest,
  signal: AbortSignal,
  onBlock: (block: Block) => void,
  // Where the answer comes from. `page` is the one open in the document.
  target: { url: string; page?: number; videos?: readonly Video[] },
) {
  const recent = turns
    .slice(-maxTurns)
    .map((turn) => ({ ...turn, answer: turn.answer.slice(0, maxTextChars) }))
  const response = await fetch(target.url, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ question, turns: recent, page: target.page, videos: target.videos }),
    signal,
  })
  if (!response.ok || !response.body) throw new Error(`Chat HTTP ${response.status}`)

  const reader = response.body.pipeThrough(new TextDecoderStream()).getReader()
  let pending = ''
  for (;;) {
    const { done, value } = await reader.read()
    if (done) return
    const lines = (pending + value).split('\n')
    pending = lines.pop() ?? ''
    for (const line of lines) onBlock(parseBlock(JSON.parse(line)))
  }
}

function parseBlock(value: unknown): Block {
  const { source } = answeredSchema.parse(value)
  return { ...blockSchema.parse(value), source }
}
