import assert from 'node:assert/strict'
import test from 'node:test'
import type { Direction } from '../interaction/select-gesture.ts'
import { glancesFor } from '../keyboard/letter-groups.ts'
import { createLexicon } from '../keyboard/lexicon.ts'
import { startingWords } from '../keyboard/words-id.ts'
import { optionsFor } from './options.ts'
import { draftText, initialSession, reduce, replyPages, type Session } from './session.ts'

// Drives the app only through the options on screen, as the eyes do.
function start() {
  let session: Session = initialSession
  let gestures = 0
  const candidates = () =>
    createLexicon([...session.learned, ...startingWords]).complete(session.open)

  function glance(direction: Direction, length: 'short' | 'long' = 'short') {
    const option = optionsFor(session, candidates())[length][direction]
    assert.ok(option, `${session.screen} offers nothing for ${length} ${direction}`)
    assert.notEqual(option.action.type, 'recalibrate')
    if (option.action.type !== 'recalibrate') session = reduce(session, option.action)
    gestures += 1
    return option.label
  }
  // Three glances a letter, with a space between words.
  function typeWord(word: string) {
    const text = draftText(session) ? ` ${word}` : word
    for (const character of text) for (const side of glancesFor(character)) glance(side)
  }
  function review() {
    glance('up', 'long')
    assert.equal(glance('left'), 'Tinjau')
  }
  return {
    review,
    glance,
    typeWord,
    receive(action: Parameters<typeof reduce>[1]) {
      session = reduce(session, action)
    },
    get session() {
      return session
    },
    get gestures() {
      return gestures
    },
  }
}

test('asks, reads and asks again using glances only', () => {
  const app = start()
  app.typeWord('fase')
  app.typeWord('bulan')
  assert.equal(app.gestures, 30)
  assert.equal(draftText(app.session), 'fase bulan')
  app.review()
  assert.equal(app.session.screen, 'review')
  assert.equal(app.glance('left'), 'Kirim')
  assert.equal(app.session.screen, 'waiting')

  const { id } = app.session.reply!
  const body = 'Bulan memantulkan cahaya Matahari ke Bumi. '.repeat(12).trim()
  app.receive({ type: 'received', id, block: { type: 'text', title: 'Fase', body } })
  assert.equal(app.session.screen, 'reading')
  app.receive({ type: 'finished', id })
  assert.equal(app.glance('right', 'long'), 'Berikutnya')
  const shown = replyPages(app.session).map(({ block }) => block.type === 'text' && block.body)
  assert.equal(shown.join(' '), body)
  app.glance('up', 'long')
  assert.equal(app.glance('right'), 'Tanya lagi')
  for (const word of ['kenapa', 'bentuknya', 'berubah']) app.typeWord(word)
  app.review()
  app.glance('left')
  assert.equal(app.session.reply?.question, 'kenapa bentuknya berubah')
  assert.equal(app.session.turns.length, 1)
})

test('a suggestion finishes the word, and going back undoes one step at a time', () => {
  const app = start()
  for (const side of glancesFor('b')) app.glance(side)
  app.glance('up', 'long')
  assert.equal(app.glance('left', 'long'), 'Saran lain')
  assert.match(app.glance('right', 'long'), /^Pakai b/)
  assert.equal(app.session.open, '')
  const word = draftText(app.session)
  app.glance('left', 'long')
  assert.equal(app.session.open, word)
  app.glance('left')
  assert.equal(app.glance('left', 'long'), 'Mundur')
  assert.equal(app.session.path.length, 0)
  assert.equal(draftText(app.session), word)
})

test('a stopped or replaced answer cannot change the session, and failures keep the question', () => {
  const app = start()
  app.typeWord('bulan')
  app.review()
  app.glance('left')
  const first = app.session.reply!.id
  const late = { type: 'text', title: '', body: 'Terlambat.' } as const
  app.glance('up', 'long')
  app.glance('left')
  assert.equal(app.session.screen, 'failed')
  app.receive({ type: 'received', id: first, block: late })
  assert.equal(app.session.screen, 'failed')
  app.glance('left')
  app.receive({ type: 'received', id: first, block: late })
  assert.deepEqual(app.session.reply?.blocks, [])
  app.receive({ type: 'broken', id: app.session.reply!.id })
  app.glance('right')
  assert.equal(draftText(app.session), 'bulan')
})

test('rest ignores ordinary glances and needs two different gestures to leave', () => {
  const app = start()
  app.typeWord('bulan')
  app.glance('up', 'long')
  app.glance('right')
  assert.equal(app.glance('left'), 'Istirahat')
  assert.deepEqual(optionsFor(app.session, []).short, {})
  app.glance('up', 'long')
  app.glance('left')
  assert.equal(draftText(app.session), 'bulan')
})

test('a suggested question needs confirmation and spares an unfinished draft', () => {
  const app = start()
  app.typeWord('bulan')
  app.review()
  app.glance('left')
  const { id } = app.session.reply!
  app.receive({ type: 'received', id, block: { type: 'text', title: '', body: 'Satelit Bumi.' } })
  const options = [
    { label: 'Fase', ask: 'Kenapa bentuk Bulan berubah?' },
    { label: 'Gerhana', ask: 'Kapan gerhana terjadi?' },
  ]
  app.receive({ type: 'received', id, block: { type: 'choices', question: 'Lanjut?', options } })
  app.receive({ type: 'finished', id })
  assert.ok(Object.values(optionsFor(app.session, []).short).every((option) => !option))

  app.glance('up', 'long')
  app.glance('right')
  app.typeWord('fase')
  app.glance('up', 'long')
  assert.equal(app.glance('left', 'short'), 'Tinjau')
  app.glance('up')
  app.receive({ type: 'show', screen: 'reading' })
  app.glance('right', 'long')
  assert.equal(app.glance('up'), 'Gerhana')
  assert.equal(app.session.screen, 'confirm')
  assert.equal(app.session.reply?.id, id)
  assert.equal(optionsFor(app.session, []).short.right, undefined)
  app.glance('left')
  assert.equal(app.session.reply?.question, 'Kapan gerhana terjadi?')
  assert.equal(draftText(app.session), 'fase')
})

test('tidying offers sentences, and the original draft can always be restored', () => {
  const app = start()
  for (const word of ['besok', 'dokter', 'jam']) app.typeWord(word)
  app.review()
  // Kirim is on the left, so no hold may share that side.
  assert.equal(optionsFor(app.session, []).long.left, undefined)
  assert.equal(app.glance('up', 'long'), 'Rapikan, kirim ke AI')
  assert.equal(app.session.screen, 'tidying')
  const sentences = ['Besok saya ke dokter jam berapa?', 'Besok dokter datang jam berapa?']
  app.receive({ type: 'tidied', id: app.session.tidy!.id, sentences })
  assert.equal(draftText(app.session), 'besok dokter jam')

  assert.equal(app.glance('right'), 'Usulan lain')
  assert.equal(app.glance('left'), 'Pakai')
  assert.equal(app.session.screen, 'review')
  assert.equal(draftText(app.session), sentences[1])
  assert.equal(app.session.reply, null)

  assert.equal(app.glance('up', 'long'), 'Draf semula')
  assert.equal(draftText(app.session), 'besok dokter jam')

  app.glance('up', 'long')
  app.receive({ type: 'tidied', id: app.session.tidy!.id, sentences })
  assert.equal(app.glance('up'), 'Draf asli')
  assert.equal(app.session.screen, 'review')
  assert.equal(draftText(app.session), 'besok dokter jam')
})

test('cancelled, late, empty and failed tidying never change the draft', () => {
  const app = start()
  app.typeWord('bulan')
  app.review()
  app.glance('up', 'long')
  const first = app.session.tidy!.id
  assert.equal(app.glance('up'), 'Batal')
  app.receive({ type: 'tidied', id: first, sentences: ['Terlambat.'] })
  assert.equal(app.session.screen, 'review')

  app.glance('up', 'long')
  app.receive({ type: 'tidied', id: first, sentences: ['Terlambat.'] })
  assert.equal(app.session.screen, 'tidying')
  app.receive({ type: 'tidyFailed', id: app.session.tidy!.id })
  assert.equal(app.session.screen, 'noSuggestion')
  assert.equal(app.glance('left'), 'Coba lagi')
  app.receive({ type: 'tidied', id: app.session.tidy!.id, sentences: [] })
  assert.equal(app.session.screen, 'noSuggestion')
  app.glance('up')
  assert.equal(draftText(app.session), 'bulan')
  assert.equal(app.glance('left'), 'Kirim')
  assert.equal(app.session.reply?.question, 'bulan')
})

test('editing an accepted sentence lets it be tidied again', () => {
  const app = start()
  app.typeWord('bulan')
  app.review()
  app.glance('up', 'long')
  app.receive({ type: 'tidied', id: app.session.tidy!.id, sentences: ['Apa itu bulan?'] })
  assert.equal(optionsFor(app.session, []).short.right, undefined)
  app.glance('left')
  app.glance('right')
  assert.equal(draftText(app.session), 'Apa itu')
  assert.equal(app.glance('up', 'long'), 'Rapikan, kirim ke AI')
})

test('setup can be repeated quickly, or in full as a backup', () => {
  const { short, long } = optionsFor({ ...initialSession, screen: 'moreMenu' }, [])
  assert.deepEqual(short.right?.action, { type: 'recalibrate', method: 'center' })
  assert.deepEqual(long.right?.action, { type: 'recalibrate', method: 'full' })
})
