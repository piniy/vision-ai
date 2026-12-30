import assert from 'node:assert/strict'
import test from 'node:test'
import { usefulSentences } from './tidy.ts'

test('keeps at most three different sentences that change the draft', () => {
  const sentences = [
    'besok dokter',
    ' Besok ke\n dokter? ',
    'Besok ke dokter?',
    '',
    'x'.repeat(400),
    'Besok dokter datang?',
    'Besok saya ke dokter.',
    'Besok ada dokter?',
  ]
  assert.deepEqual(usefulSentences('besok dokter', sentences), [
    'Besok ke dokter?',
    'Besok dokter datang?',
    'Besok saya ke dokter.',
  ])
})
