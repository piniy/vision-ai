import assert from 'node:assert/strict'
import test from 'node:test'
import { mergeWordList } from './word-list.ts'
import { startingWords } from './words-id.ts'

test('the word list keeps typeable words in order and always contains the starter words', () => {
  const words = mergeWordList('aku 9\nfs55 8\nlni 7\nx 6\nke 5\nrumah-rumah 4\nkarangan 3\n')
  assert.deepEqual(words.slice(0, 3), ['aku', 'ke', 'karangan'])
  for (const word of startingWords) assert.ok(words.includes(word))
  for (const debris of ['fs55', 'lni', 'x', 'rumah-rumah']) assert.ok(!words.includes(debris))
})
