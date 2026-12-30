import assert from 'node:assert/strict'
import test from 'node:test'
import { choosePassages } from '../documents/evidence.ts'
import type { DocumentEntry } from '../documents/shelf.ts'
import type { Direction } from '../interaction/select-gesture.ts'
import { optionsFor } from '../session/options.ts'
import { draftText, initialSession, reduce, type Session } from '../session/session.ts'
import type { Video } from '../videos/videos.ts'
import { followUpChoices, type Block } from './blocks.ts'
import { groundedClarify, resolveDraft } from './offers.ts'

const videos: Video[] = ['aaaaaaaaaaa', 'bbbbbbbbbbb'].map((id) => ({
  id,
  title: `Video ${id}`,
  channel: 'Kanal',
  seconds: 100,
  thumbnail: `https://i.ytimg.com/vi/${id}/hqdefault.jpg`,
}))
const documents = [
  { id: 'mata', title: 'Mata', publisher: 'P', texts: ['Kornea membelokkan cahaya.'] },
  {
    id: 'bulan',
    title: 'Bulan',
    publisher: 'P',
    texts: ['Bulan memantulkan cahaya.', 'Gerhana hanya terjadi\nsaat purnama.'],
  },
]
const passages = choosePassages(documents, 'kapan gerhana')
const library: DocumentEntry[] = documents.map(({ id, title, publisher, texts }) => ({
  id,
  title,
  publisher,
  difference: '',
  pages: texts.map(() => ({ width: 600, height: 800 })),
  isReadable: true,
}))

function answered(blocks: Block[], changes: Partial<Session> = {}) {
  const reply = { id: 1, question: 'kenapa itu terjadi', blocks, status: 'done', isWeb: false }
  let session: Session = {
    ...initialSession,
    ...changes,
    shelf: { ...initialSession.shelf, library },
    screen: 'reading',
    reply: reply as Session['reply'],
  }
  return {
    glance(direction: Direction, length: 'short' | 'long' = 'short') {
      const option = optionsFor(session, [])[length][direction]
      assert.ok(option, `${session.screen} offers nothing for ${length} ${direction}`)
      if (option.action.type !== 'recalibrate') session = reduce(session, option.action)
      return option.label
    },
    receive(action: Parameters<typeof reduce>[1]) {
      session = reduce(session, action)
    },
    get session() {
      return session
    },
  }
}

test('the model can only point at videos and pages that the app offered', () => {
  const offers = { videos, passages, context: [] }
  assert.deepEqual(resolveDraft({ type: 'video', number: 2, reason: 'Singkat.' }, offers), {
    type: 'video',
    video: videos[1],
    reason: 'Singkat.',
  })
  assert.equal(resolveDraft({ type: 'video', number: 3, reason: '' }, offers), null)

  assert.deepEqual(
    passages.map(({ id, page }) => [id, page]),
    [['bulan', 2]],
  )
  const pick = { type: 'document', number: 1, reason: '' } as const
  const real = resolveDraft({ ...pick, quote: 'Gerhana hanya terjadi saat purnama.' }, offers)
  assert.ok(real?.type === 'document')
  assert.deepEqual([real.id, real.page], ['bulan', 2])
  assert.equal(real.quote, 'Gerhana hanya terjadi saat purnama.')
  // The page may still be opened, but an invented sentence is never shown as a quote.
  const invented = resolveDraft({ ...pick, quote: 'Gerhana terjadi setiap malam.' }, offers)
  assert.ok(invented?.type === 'document')
  assert.equal(invented.quote, '')
  assert.equal(resolveDraft({ ...pick, number: 2, quote: '' }, offers), null)
})

test('a PDF page is offered only when it shares the subject of the question', () => {
  const eye = [
    {
      id: 'mata',
      title: 'Cara Kerja Mata',
      publisher: 'P',
      texts: ['Kornea membelokkan cahaya biru.'],
    },
  ]
  const found = (question: string) => choosePassages(eye, question).length
  assert.equal(found('cara membuat teh manis'), 0)
  assert.equal(found('kenapa langit malam berwarna biru'), 0)
  assert.equal(found('apa itu kornea'), 1)
  assert.equal(found('bagaimana cara kerja mata'), 1)
  // A follow-up is searched together with the question before it.
  assert.equal(found('apa itu kornea kenapa begitu'), 1)
})

test('follow-ups that do not fit a card are left out', () => {
  const good = { label: 'Gerhana', ask: 'Kenapa gerhana terjadi?' }
  const long = { label: 'Pertanyaan yang jauh terlalu panjang untuk kartu', ask: 'Kenapa?' }
  const block = followUpChoices([long, good, { label: ' ', ask: 'Apa?' }, good, good, good])
  assert.ok(block?.type === 'choices')
  assert.deepEqual(block.options, [good])
  assert.equal(followUpChoices([long]), null)
})

test('clarification keeps only meanings found in the active context', () => {
  const option = (label: string, refers: string) => ({ label, refers, ask: `Kenapa ${label}?` })
  const draft = {
    type: 'clarify' as const,
    question: 'Maksudmu yang mana?',
    options: [option('fase', 'fase Bulan'), option('komet', 'komet'), option('gerhana', 'gerhana')],
  }
  const block = groundedClarify(draft, ['Fase\nBulan berbeda dari gerhana.'])
  assert.ok(block.type === 'clarify')
  assert.deepEqual(
    block.options.map(({ label }) => label),
    ['fase', 'gerhana'],
  )
  assert.equal(groundedClarify(draft, ['Lain sekali.']).type, 'text')
})

test('a video in an answer plays without replacing the search results, then returns', () => {
  const app = answered([{ type: 'video', video: videos[1], reason: '' }], {
    videos: { ...initialSession.videos, results: [videos[0]] },
    page: 0,
  })
  assert.equal(app.glance('up'), 'Putar')
  assert.equal(app.session.screen, 'player')
  assert.equal(app.session.videos.suggested?.id, videos[1].id)
  app.receive({ type: 'playerChanged', status: 'paused', seconds: 5, duration: 100 })
  assert.equal(app.glance('right'), 'Ke jawaban')
  assert.equal(app.session.screen, 'reading')
  assert.deepEqual(app.session.videos.results, [videos[0]])

  app.glance('up')
  app.receive({ type: 'playerFailed', failure: 'other' })
  app.glance('left')
  assert.equal(app.session.videos.suggested?.id, videos[1].id)
})

test('a cited page opens the right document and leads back to the answer', () => {
  const cited: Block = {
    type: 'document',
    id: 'bulan',
    title: 'Bulan',
    publisher: 'P',
    page: 2,
    quote: '',
    reason: '',
  }
  const app = answered([cited])
  assert.equal(app.glance('up'), 'Buka hlm. 2')
  assert.equal(app.session.screen, 'document')
  assert.equal(app.session.shelf.index, 1)
  assert.equal(app.session.shelf.positions.bulan.page, 1)
  // This document was never opened before, so there is no earlier place to return to.
  assert.equal(app.session.shelf.returnTo, null)
  app.glance('up', 'long')
  assert.equal(app.glance('left', 'long'), 'Ke jawaban')
  assert.equal(app.session.screen, 'reading')

  const missing = answered([{ ...cited, id: 'dihapus' }])
  assert.equal(optionsFor(missing.session, []).short.up, undefined)
})

test('clarification shows two meanings at a time, asks before sending and can be edited', () => {
  const options = ['Fase', 'Gerhana', 'Purnama'].map((label) => ({
    label,
    ask: `Kenapa ${label}?`,
  }))
  const app = answered([{ type: 'clarify', question: 'Yang mana?', options }])
  const labels = () => {
    const { short } = optionsFor(app.session, [])
    return [short.left?.label, short.up?.label, short.right?.label]
  }
  assert.deepEqual(labels(), ['Fase', 'Kembali', 'Gerhana'])
  assert.equal(app.glance('up', 'long'), 'Opsi lain')
  assert.equal(app.glance('left'), 'Pilihan lain')
  assert.deepEqual(labels(), ['Purnama', 'Kembali', undefined])
  app.glance('left')
  assert.equal(app.session.screen, 'confirm')
  assert.equal(app.session.proposal, 'Kenapa Purnama?')
  app.glance('up')
  app.glance('up', 'long')
  assert.equal(app.glance('right'), 'Sunting')
  assert.equal(draftText(app.session), 'kenapa itu terjadi')
})
