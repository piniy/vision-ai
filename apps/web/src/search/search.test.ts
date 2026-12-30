import assert from 'node:assert/strict'
import test from 'node:test'
import type { Direction } from '../interaction/select-gesture.ts'
import { optionsFor } from '../session/options.ts'
import { draftText, initialSession, reduce, type Session } from '../session/session.ts'
import { readResults, webSource } from './results.ts'

const results = readResults({
  results: [
    { title: 'A', url: 'javascript:alert(1)', content: 'Alamat ini tidak boleh dipakai.' },
    { title: ' ', url: 'https://www.contoh.example/a', content: 'Hujan turun pada hari Senin.' },
    { title: 'B', url: 'https://lain.example/b', content: 'Hujan turun pada hari Selasa.' },
  ],
})

test('a website is named only when its text contains the quote', () => {
  assert.deepEqual(
    results.map(({ title, site }) => [title, site]),
    [
      ['contoh.example', 'contoh.example'],
      ['B', 'lain.example'],
    ],
  )
  // The number was wrong, so the site that has the sentence is named instead.
  const source = webSource('hujan turun pada hari Selasa', 1, results)
  assert.equal(typeof source === 'object' && source.site, 'lain.example')
  assert.equal(webSource('Hujan turun pada hari Rabu.', 1, results), 'unverified')
  assert.equal(webSource('', 0, results), 'general')
})

test('nothing is searched before Cari, and an answer keeps the unfinished draft', () => {
  let session: Session = { ...initialSession, words: ['cuaca', 'besok'], screen: 'review' }
  function glance(direction: Direction, length: 'short' | 'long' = 'short') {
    const option = optionsFor(session, [])[length][direction]
    assert.ok(option, `${session.screen} offers nothing for ${length} ${direction}`)
    if (option.action.type !== 'recalibrate') session = reduce(session, option.action)
    return option.label
  }
  assert.equal(glance('right', 'long'), 'Cari di web')
  assert.equal(session.reply === null, true)
  assert.equal(glance('up'), 'Batal')
  assert.equal(draftText(session), 'cuaca besok')
  assert.equal(session.screen, 'review')

  glance('right', 'long')
  assert.equal(glance('left'), 'Cari')
  assert.equal(session.reply?.question, 'cuaca besok')
  assert.equal(session.reply?.isWeb, true)
  const { id } = session.reply!
  const source = webSource('Hujan turun pada hari Selasa.', 2, results)
  session = reduce(session, {
    type: 'received',
    id,
    block: { type: 'text', title: '', body: 'Hujan.', source },
  })
  session = reduce(session, { type: 'finished', id })
  glance('up', 'long')
  assert.equal(optionsFor(session, []).long.right, undefined)
  assert.equal(glance('left', 'long'), 'Lihat sumber')
  glance('up')

  // An ordinary answer can be looked up on the web without touching a new draft.
  session = { ...session, words: ['draf'], reply: { ...session.reply!, isWeb: false } }
  glance('up', 'long')
  assert.equal(glance('right', 'long'), 'Cari di web')
  assert.equal(optionsFor(session, []).short.right, undefined)
  glance('left')
  assert.equal(draftText(session), 'draf')
  assert.equal(session.reply?.isWeb, true)
  session = reduce(session, { type: 'broken', id: session.reply!.id })
  assert.equal(glance('left'), 'Coba lagi')
  assert.equal(session.reply?.isWeb, true)
})
