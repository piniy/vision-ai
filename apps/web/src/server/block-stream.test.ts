import assert from 'node:assert/strict'
import test from 'node:test'
import type { Block } from '../chat/blocks.ts'
import { neverEmpty, withFollowUps } from './block-stream.ts'

const text: Block = { type: 'text', title: 'Judul', body: 'Isi.' }
const choices: Block = {
  type: 'choices',
  question: 'Mau lanjut ke mana?',
  options: [{ label: 'Gerhana', ask: 'Kenapa gerhana terjadi?' }],
}

async function* from(...items: Block[]) {
  yield* items
}

test('an empty answer is asked once more, then reported as a failure', async () => {
  const attempts = [from(), from(text)]
  assert.deepEqual(await collect(neverEmpty(() => attempts.shift()!)), [text])
  assert.equal(attempts.length, 0)

  let count = 0
  const alwaysEmpty = neverEmpty(() => {
    count += 1
    return from()
  })
  await assert.rejects(collect(alwaysEmpty))
  assert.equal(count, 2)
})

test('an answer that already started is never asked again', async () => {
  let count = 0
  const answer = neverEmpty(async function* () {
    count += 1
    yield text
    throw new Error('cut off')
  })
  await assert.rejects(collect(answer), /cut off/)
  assert.equal(count, 1)
})

test('follow-up choices are added only when the answer does not end with a question', async () => {
  const seen: Block[][] = []
  const suggest = async (blocks: Block[]) => {
    seen.push([...blocks])
    return choices
  }
  assert.deepEqual(await collect(withFollowUps(from(text), suggest)), [text, choices])
  assert.deepEqual(await collect(withFollowUps(from(text, choices), suggest)), [text, choices])
  assert.deepEqual(seen, [[text]])
  // The answer stays whole when no follow-up came back.
  assert.deepEqual(await collect(withFollowUps(from(text), async () => null)), [text])
})

async function collect(blocks: AsyncIterable<Block>) {
  const all: Block[] = []
  for await (const block of blocks) all.push(block)
  return all
}
