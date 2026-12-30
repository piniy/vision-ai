import type { Block } from '../chat/blocks.ts'

// One JSON block per line. An error in `blocks` breaks the response, so the browser never mistakes
// a cut-off answer for a whole one.
export function streamBlocks(blocks: AsyncGenerator<Block>) {
  const encoder = new TextEncoder()
  const body = new ReadableStream<Uint8Array>({
    async pull(controller) {
      const { done, value } = await blocks.next()
      if (done) controller.close()
      else controller.enqueue(encoder.encode(JSON.stringify(value) + '\n'))
    },
    async cancel() {
      await blocks.return(undefined)
    },
  })
  return new Response(body, {
    headers: { 'Content-Type': 'application/x-ndjson; charset=utf-8', 'Cache-Control': 'no-store' },
  })
}

const maxAttempts = 2

// A model may return a valid but empty list. Nothing was shown yet, so asking again is safe.
export async function* neverEmpty<Part>(ask: () => AsyncIterable<Part>) {
  for (let attempt = 1; attempt <= maxAttempts; attempt++) {
    let isEmpty = true
    for await (const part of ask()) {
      isEmpty = false
      yield part
    }
    if (!isEmpty) return
  }
  throw new Error('The model returned an empty answer')
}

// Small models rarely add the follow-up questions by themselves, so they are asked for separately.
export async function* withFollowUps(
  blocks: AsyncIterable<Block>,
  suggest: (blocks: Block[]) => Promise<Block | null>,
) {
  const sent: Block[] = []
  for await (const block of blocks) {
    sent.push(block)
    yield block
  }
  const last = sent.at(-1)
  if (!last || last.type === 'choices' || last.type === 'clarify') return
  const followUps = await suggest(sent)
  if (followUps) yield followUps
}
