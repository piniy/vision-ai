import { Output, streamText, type ModelMessage } from 'ai'
import type { z } from 'zod'
import type { Turn } from '../chat/chat-request'
import { answerModel } from './ai-model'
import { neverEmpty } from './block-stream'

type AnswerRequest<Part> = {
  // Names the feature in the server log.
  name: string
  instructions: string
  turns: Turn[]
  prompt: string
  element: z.ZodType<Part>
  abortSignal: AbortSignal
}

// Yields each part of the answer as soon as it is complete and matches the schema. Throws when the
// provider failed, the answer was cut off or it stayed empty.
export function streamAnswer<Part>(request: AnswerRequest<Part>) {
  return neverEmpty(() => streamOnce(request))
}

async function* streamOnce<Part>({
  name,
  instructions,
  turns,
  prompt,
  element,
  abortSignal,
}: AnswerRequest<Part>) {
  const history: ModelMessage[] = turns.flatMap((turn) => [
    { role: 'user', content: turn.question },
    { role: 'assistant', content: turn.answer },
  ])
  const result = streamText({
    model: answerModel,
    instructions,
    messages: [...history, { role: 'user', content: prompt }],
    output: Output.array({ element, name: 'jawaban' }),
    reasoning: 'none',
    maxOutputTokens: 1_200,
    maxRetries: 0,
    timeout: { firstChunkMs: 60_000, chunkMs: 20_000 },
    abortSignal,
    // Questions and answers are private, so only the kind of failure is logged.
    onError({ error }) {
      console.error(`Vision AI ${name}: ${error instanceof Error ? error.name : 'unknown error'}`)
    },
  })
  for await (const part of result.elementStream) yield part
  await result.output
}
