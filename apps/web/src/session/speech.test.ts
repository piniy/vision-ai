import assert from 'node:assert/strict'
import test from 'node:test'
import { optionsFor } from './options.ts'
import { draftText, initialSession, reduce, type Action, type Session } from './session.ts'

const run = (session: Session, ...actions: Action[]) => actions.reduce(reduce, session)
const talking = () => ({ ...run(initialSession, { type: 'go', area: 'talk' }), words: ['halo'] })
const labels = (session: Session) => {
  const { short, long } = optionsFor(session, [])
  return [short.left, short.up, short.right, long.left].map((option) => option?.label)
}

test('a reviewed sentence is spoken, never sent to the AI', () => {
  const review = run(talking(), { type: 'show', screen: 'review' })
  assert.deepEqual(labels(review), ['Ubah', undefined, 'Bacakan', 'Kembali'])
  assert.equal(optionsFor(review, []).long.up?.label, 'Panel')
  const speaking = run(review, { type: 'speak' })
  assert.equal(speaking.screen, 'speaking')
  assert.deepEqual(labels(speaking), [undefined, undefined, undefined, 'Hentikan'])
  const spoken = run(speaking, { type: 'spoken', id: speaking.speech })
  assert.deepEqual(labels(spoken), ['Ubah', 'Kalimat baru', 'Ulangi', undefined])
  assert.equal(draftText(run(spoken, { type: 'newSentence' })), '')
})

test('a late result from a stopped sentence is ignored, and a failure keeps the draft', () => {
  const first = run(talking(), { type: 'speak' })
  const again = run(first, { type: 'show', screen: 'review' }, { type: 'speak' })
  assert.equal(run(again, { type: 'spoken', id: first.speech }).screen, 'speaking')
  const failed = run(again, { type: 'speechFailed', id: again.speech })
  assert.equal(failed.screen, 'speechFailed')
  assert.equal(draftText(failed), 'halo')
})

test('Percakapan and Vision AI keep their own drafts', () => {
  const vision = run(talking(), { type: 'go', area: 'vision' })
  assert.equal(draftText(vision), '')
  assert.equal(draftText(run(vision, { type: 'go', area: 'talk' })), 'halo')
})

test('leaving a waiting answer stops it, so it is not requested twice', () => {
  const asked = run({ ...initialSession, area: 'vision', words: ['apa'] }, { type: 'send' })
  const back = run(asked, { type: 'go', area: 'talk' }, { type: 'go', area: 'vision' })
  assert.equal(back.reply?.status, 'stopped')
})
