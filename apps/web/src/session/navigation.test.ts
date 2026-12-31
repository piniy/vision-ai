import assert from 'node:assert/strict'
import test from 'node:test'
import type { Direction } from '../interaction/select-gesture.ts'
import { isSessionAction, optionsFor } from './options.ts'
import { initialSession, reduce, type Action, type Session } from './session.ts'

function start(overrides: Partial<Session> = {}) {
  let session: Session = { ...initialSession, area: 'vision', ...overrides }
  function send(action: Action) {
    session = reduce(session, action)
  }
  function glance(direction: Direction, length: 'short' | 'long' = 'short') {
    const option = optionsFor(session, [])[length][direction]
    assert.ok(option, `${session.screen} offers nothing for ${length} ${direction}`)
    assert.notEqual(option.action.type, 'recalibrate')
    if (isSessionAction(option.action)) send(option.action)
    return option.label
  }
  return {
    send,
    glance,
    get session() {
      return session
    },
  }
}

test('holding up opens the panel and Tutup restores the screen', () => {
  const videos = { ...initialSession.videos, status: 'paused' as const, seconds: 90, duration: 900 }
  const app = start({ screen: 'controls', videos })
  assert.equal(app.glance('up', 'long'), 'Panel')
  assert.equal(app.session.screen, 'panel')
  assert.equal(app.glance('left', 'long'), 'Tutup')
  assert.equal(app.session.screen, 'controls')
  assert.equal(app.session.videos, videos)
})

test('a reply that arrives behind the panel does not push it away', () => {
  const app = start({ words: ['halo'], screen: 'review' })
  app.send({ type: 'send' })
  app.send({ type: 'openPanel' })
  const id = app.session.reply!.id
  app.send({ type: 'received', id, block: { type: 'text', title: '', body: 'Hai.' } })
  app.send({ type: 'finished', id })
  assert.equal(app.session.screen, 'panel')
  app.send({ type: 'closePanel' })
  assert.equal(app.session.screen, 'reading')
})

test('Beranda has the panel too, and leads back to it', () => {
  const app = start({ area: 'home' })
  assert.equal(app.glance('up', 'long'), 'Panel')
  assert.equal(app.glance('up'), 'Beranda')
  assert.equal(app.session.area, 'home')
})

const labels = (session: Session, candidates: string[] = []) => {
  const { short, long } = optionsFor(session, candidates)
  return [short.left, short.up, short.right, long.left, long.up, long.right].map((o) => o?.label)
}

test('the typing menu follows one pattern for chat and PDF', () => {
  const menu: Session = { ...initialSession, area: 'vision', screen: 'menu', words: ['halo'] }
  assert.deepEqual(labels(menu), [undefined, 'Tinjau', 'Angka', 'Kembali', 'Panel', 'Akses cepat'])
  assert.equal(labels({ ...menu, documentId: 'a' })[5], 'Ke PDF')
})

test('Saran lain offers three more words and picking one adds it', () => {
  const candidates = ['bulan', 'buku', 'buka', 'bumi', 'buah', 'bulat']
  const app = start({ open: 'bu', screen: 'words' })
  assert.deepEqual(labels(app.session, candidates).slice(0, 3), ['buku', 'buka', 'bumi'])
  const next = optionsFor(app.session, candidates).long.right
  assert.equal(next?.label, 'Kata berikutnya')
  app.send({ type: 'moreWords' })
  assert.deepEqual(labels(app.session, candidates).slice(0, 3), ['buah', 'bulat', undefined])
  app.send({ type: 'pickWord', word: 'buah' })
  assert.deepEqual(app.session.words, ['buah'])
  assert.equal(app.session.screen, 'type')
})

test('digits are typed by group and erased from the last character', () => {
  const app = start({ open: 'ab', screen: 'menu' })
  assert.equal(app.glance('right'), 'Angka')
  app.glance('left')
  app.glance('left')
  assert.equal(app.glance('up'), '1')
  app.glance('left')
  assert.equal(app.glance('up'), '2')
  assert.equal(app.session.open, 'ab12')
  for (const left of ['ab1', 'ab', 'a', '']) {
    app.glance('left', 'long')
    assert.equal(app.session.open, left)
  }
  assert.equal(app.glance('left', 'long'), 'Kembali')
  assert.equal(app.session.screen, 'menu')
})

test('a short glance to the left never sends anything out', () => {
  const sends = ['send', 'sendProposal', 'search', 'searchVideos', 'tidy']
  const base: Session = { ...initialSession, area: 'vision', proposal: 'Apa?' }
  const search = { query: 'bulan', from: 'review' } as const
  for (const screen of ['review', 'reviewMenu', 'confirm', 'searchReview'] as const)
    for (const words of [[], ['bulan']])
      for (const documentId of [null, 'a']) {
        const left = optionsFor({ ...base, screen, words, documentId, search }, []).short.left
        assert.ok(!sends.includes(left?.action.type ?? ''), `${screen}: ${left?.label}`)
      }
})

test('Tanya AI sits on the right, and Rapikan waits in the review menu', () => {
  const review: Session = { ...initialSession, area: 'vision', screen: 'review', words: ['bulan'] }
  assert.deepEqual(labels(review), ['Ubah', 'Cari video', 'Tanya AI', 'Kembali', 'Menu', undefined])
  assert.deepEqual(labels({ ...review, screen: 'reviewMenu' }), [
    'Cari di web',
    undefined,
    'Rapikan, kirim ke AI',
    'Kembali',
    'Panel',
    undefined,
  ])
})

const reply = (blocks: NonNullable<Session['reply']>['blocks']) => ({
  id: 1,
  question: 'Apa?',
  blocks,
  status: 'done' as const,
  isWeb: false,
})

test('holding left on the first part goes back to typing and keeps the answer', () => {
  const answered = reply([{ type: 'text', title: '', body: 'Bulan.' }])
  const app = start({ screen: 'reading', reply: answered })
  assert.equal(app.glance('left', 'long'), 'Kembali')
  assert.equal(app.session.screen, 'type')
  assert.equal(app.session.reply, answered)
})

test('a clarification offers two meanings at the sides and more above', () => {
  const clarify = (first: string, second: string) => ({
    type: 'clarify' as const,
    question: 'Yang mana?',
    options: [first, second].map((label) => ({ label, ask: `${label}?` })),
  })
  const app = start({ screen: 'reading', reply: reply([clarify('A', 'B'), clarify('C', 'D')]) })
  assert.deepEqual(labels(app.session).slice(0, 3), ['A', 'Kandidat lain', 'B'])
  app.glance('up')
  assert.deepEqual(labels(app.session).slice(0, 3), ['C', 'Kandidat lain', 'D'])
})

const video = { ...initialSession.videos, status: 'paused' as const, seconds: 90, duration: 900 }

test('choosing a time: hold left goes to the controls, hold right plays on', () => {
  const app = start({ screen: 'seek', videos: video })
  assert.deepEqual(labels(app.session), [
    'Mundur 10 dtk',
    undefined,
    'Maju 10 dtk',
    'Ke kontrol',
    'Lompat',
    'Lanjutkan',
  ])
})

test('holding left on the first jump level returns to choosing a time', () => {
  const app = start({ screen: 'jump', videos: video })
  assert.equal(app.glance('left', 'long'), 'Kembali')
  assert.equal(app.session.screen, 'seek')
})

test('a visit to the settings keeps the half chosen letter', () => {
  const app = start({ path: ['left'], screen: 'type' })
  app.send({ type: 'openPanel' })
  app.send({ type: 'show', screen: 'settings' })
  app.send({ type: 'show', screen: 'panel' })
  app.send({ type: 'closePanel' })
  assert.deepEqual(app.session.path, ['left'])
})
