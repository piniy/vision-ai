import assert from 'node:assert/strict'
import test from 'node:test'
import type { DocumentEntry } from '../documents/shelf.ts'
import type { Direction } from '../interaction/select-gesture.ts'
import type { Video } from '../videos/videos.ts'
import { isSessionAction, optionsFor } from './options.ts'
import { draftText, initialSession, reduce, type Action, type Session } from './session.ts'

const library: DocumentEntry[] = ['bulan', 'mata'].map((id) => ({
  id,
  title: id,
  publisher: 'P',
  difference: '',
  pages: [1, 2, 3].map(() => ({ width: 600, height: 300 })),
  isReadable: true,
}))
const results: Video[] = ['aaaaaaaaaaa', 'bbbbbbbbbbb'].map((id) => ({
  id,
  title: id,
  channel: 'Kanal',
  seconds: 300,
  thumbnail: '',
}))

function start(overrides: Partial<Session> = {}) {
  let session: Session = { ...initialSession, area: 'vision', ...overrides }
  const send = (action: Action) => void (session = reduce(session, action))
  send({ type: 'loadLibrary', library })
  return {
    send,
    glance(direction: Direction, length: 'short' | 'long' = 'short') {
      const option = optionsFor(session, [])[length][direction]
      assert.ok(option, `${session.screen} offers nothing for ${length} ${direction}`)
      if (isSessionAction(option.action)) send(option.action)
      return [option.label, option.detail].filter(Boolean).join(' ')
    },
    labels: () =>
      (['left', 'up', 'right'] as const).map((side) => optionsFor(session, []).short[side]?.label),
    get session() {
      return session
    },
  }
}
type App = ReturnType<typeof start>

function openQuick(app: App) {
  app.send({ type: 'openPanel' })
  assert.equal(app.glance('up', 'long'), 'Akses cepat')
}
function watch(app: App, seconds: number) {
  app.send({ type: 'searchVideos', query: 'bulan' })
  app.send({ type: 'videosFound', id: app.session.videos.searchId, results })
  assert.equal(app.glance('up'), 'Putar')
  app.send({ type: 'playerChanged', status: 'paused', seconds, duration: 300 })
}

test('without a history it leads to where each thing starts', () => {
  const app = start()
  openQuick(app)
  assert.deepEqual(app.labels(), ['Cari video', undefined, 'Daftar PDF'])
  assert.equal(app.glance('left', 'long'), 'Kembali')
  assert.equal(app.session.screen, 'panel')
  app.glance('left', 'long')
  assert.equal(app.session.screen, 'type')
})

test('one draft can be searched as a video and then asked', () => {
  const app = start({ words: ['bulan'], screen: 'review' })
  assert.deepEqual(app.labels(), ['Ubah', 'Cari video', 'Tanya AI'])
  app.glance('up')
  app.send({ type: 'videosFound', id: app.session.videos.searchId, results })
  app.glance('up', 'long')
  assert.equal(app.glance('right'), 'Tanya AI')
  assert.equal(app.session.screen, 'review')
  app.glance('right')
  assert.equal(app.session.reply?.question, 'bulan')
})

test('the last video opens paused where it was left, also after another search', () => {
  const app = start({ words: ['bulan'] })
  watch(app, 84)
  app.glance('left', 'long')
  app.glance('right')
  app.send({ type: 'searchVideos', query: 'mars' })
  openQuick(app)
  assert.equal(app.glance('left'), 'Video terakhir 1:24')
  assert.equal(app.session.screen, 'controls')
  assert.equal(app.session.videos.opened?.id, 'aaaaaaaaaaa')
  assert.equal(app.session.videos.status, 'paused')
  // The new search has no results yet, so there is only the draft to go back to.
  assert.equal(app.glance('left', 'long'), 'Kembali')
  assert.equal(app.session.screen, 'review')
})

test('playing the same video again goes on, and a finished one starts over', () => {
  const app = start()
  watch(app, 84)
  app.glance('left', 'long')
  app.glance('up')
  assert.equal(app.session.videos.seconds, 84)
  app.send({ type: 'playerChanged', status: 'ended', seconds: 300, duration: 300 })
  app.glance('left', 'long')
  app.glance('up')
  assert.equal(app.session.videos.seconds, 0)
})

test('the last PDF opens on its last page, even when the list moved on', () => {
  const app = start()
  openQuick(app)
  app.glance('right')
  app.glance('up')
  app.glance('right', 'long')
  while (app.glance('left', 'long') !== 'Ke daftar');
  app.glance('up')
  app.glance('right', 'long')
  app.send({ type: 'show', screen: 'shelf' })
  app.glance('right')
  openQuick(app)
  assert.equal(app.glance('right'), 'PDF terakhir Halaman 2')
  assert.equal(app.session.shelf.index, 0)
  assert.equal(app.session.screen, 'document')
})

test('the last answer comes back with its document, and no draft is lost', () => {
  const app = start({ words: ['chat'] })
  app.send({ type: 'browse', by: 1 })
  app.send({ type: 'openDocument' })
  app.send({ type: 'askDocument' })
  app.send({ type: 'pickWord', word: 'apa' })
  app.send({ type: 'send' })
  const { id } = app.session.reply!
  app.send({ type: 'received', id, block: { type: 'text', title: '', body: 'Mata.' } })
  app.send({ type: 'finished', id })
  app.send({ type: 'go', area: 'talk' })
  app.send({ type: 'pickWord', word: 'halo' })
  app.send({ type: 'browse', by: -1 })
  openQuick(app)
  assert.equal(app.glance('up'), 'Jawaban terakhir Bagian 1')
  assert.equal(app.session.screen, 'reading')
  assert.equal(app.session.area, 'vision')
  assert.equal(app.session.shelf.index, 1)
  app.send({ type: 'openChat' })
  assert.equal(draftText(app.session), 'chat')
  app.send({ type: 'go', area: 'talk' })
  assert.equal(draftText(app.session), 'halo')
})

test('an answer that arrives behind quick access waits there', () => {
  const app = start({ words: ['halo'], screen: 'review' })
  app.glance('right')
  const { id } = app.session.reply!
  app.send({ type: 'openPanel' })
  app.glance('up', 'long')
  app.send({ type: 'received', id, block: { type: 'text', title: '', body: 'Hai.' } })
  assert.equal(app.session.screen, 'quick')
  app.glance('left', 'long')
  app.glance('left', 'long')
  assert.equal(app.session.screen, 'reading')
})
