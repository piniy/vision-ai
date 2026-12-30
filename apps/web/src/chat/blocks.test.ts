import assert from 'node:assert/strict'
import test from 'node:test'
import { blockText, pagesOf, type Block } from './blocks.ts'

test('steps split over screens keep their order and numbering', () => {
  const steps = Array.from({ length: 6 }, (_, index) => `Langkah ${index + 1}`)
  const pages = pagesOf({ type: 'steps', title: 'Cara', steps })
  assert.deepEqual(
    pages.map(({ start }) => start),
    [0, 4],
  )
  assert.deepEqual(
    pages.flatMap(({ block }) => (block.type === 'steps' ? block.steps : [])),
    steps,
  )
})

test('content too large for its component is still readable in full', () => {
  const long = 'Kalimat ini cukup panjang untuk mengisi layar. '.repeat(20).trim()
  const blocks: Block[] = [
    { type: 'steps', title: 'Cara', steps: [long, 'Selesai.'] },
    { type: 'points', title: 'Hal', points: [{ name: 'Satu', detail: long }] },
    { type: 'choices', question: 'Pilih?', options: [{ label: long, ask: long }] },
  ]
  for (const block of blocks) {
    const pages = pagesOf(block)
    assert.ok(pages.every((page) => page.block.type === 'text'))
    const shown = pages.map((page) => blockText(page.block)).join(' ')
    assert.equal(shown.replace(/\s+/g, ' '), blockText(block).replace(/\s+/g, ' '))
  }
})
