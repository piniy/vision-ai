import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'
import test from 'node:test'
import type { Direction } from '../interaction/select-gesture.ts'
import { locateQuote } from '../chat/quotes.ts'
import { isSessionAction, optionsFor } from '../session/options.ts'
import { draftText, initialSession, reduce, type Session } from '../session/session.ts'
import { choosePages } from './evidence.ts'
import { firstPosition, turnPart } from './reading.ts'
import { positionOf } from './shelf.ts'

const folder = new URL('../../public/documents/', import.meta.url)
const library = JSON.parse(readFileSync(new URL('library.json', folder), 'utf8'))
const texts: string[] = JSON.parse(readFileSync(new URL('fase-bulan.json', folder), 'utf8'))
const view = { width: 1_300, height: 680 }

test('parts cover every line of the document, forward and back', () => {
  const pages = [
    { width: 600, height: 800 },
    { width: 800, height: 300 },
  ]
  const seen = [firstPosition]
  for (;;) {
    const next = turnPart(seen.at(-1)!, 1, pages, view)
    if (!next) break
    seen.push(next)
  }
  // 1040 px wide, so the first page is 1387 px high and needs three overlapping parts.
  assert.deepEqual(
    seen.map(({ page }) => page),
    [0, 0, 0, 1],
  )
  const height = 1040 * (800 / 600)
  assert.ok((seen[1].top - seen[0].top) * height < view.height)
  assert.ok(Math.abs(seen[2].top * height + view.height - height) < 1)
  const back = turnPart(seen[3], -1, pages, view)
  assert.ok(back && back.page === 0 && Math.abs(back.top - seen[2].top) < 1e-9)
  assert.equal(turnPart(firstPosition, -1, pages, view), null)
})

test('a citation counts only when the quote is really in the document', () => {
  assert.equal(locateQuote('berlangsung sekitar 29,5 hari', 3, texts), 3)
  assert.equal(locateQuote('permukaannya memantulkan cahaya', 4, texts), 1)
  assert.equal(locateQuote('Bulan terbuat dari keju.', 1, texts), 'unverified')
  assert.equal(locateQuote('Bulan', 1, texts), 'unverified')
  assert.equal(locateQuote('', 2, texts), 'unverified')
  assert.equal(locateQuote('', 0, texts), 'general')
})

test('a long document sends the open page and the pages that match', () => {
  assert.deepEqual(choosePages(texts, 'apa saja', 1, 10_000), [1, 2, 3, 4])
  const chosen = choosePages(texts, 'orbit miring', 1, 900)
  assert.deepEqual(chosen, [1, 4])
})

test('asking about a PDF keeps the chat draft and returns to the same place', () => {
  let session: Session = { ...initialSession, area: 'vision', words: ['halo'] }
  session = reduce(session, { type: 'loadLibrary', library })
  session = reduce(session, { type: 'measure', view })
  function glance(direction: Direction, length: 'short' | 'long' = 'short') {
    const option = optionsFor(session, [])[length][direction]
    assert.ok(option, `${session.screen} offers nothing for ${length} ${direction}`)
    if (isSessionAction(option.action)) session = reduce(session, option.action)
    return option.label
  }
  glance('up', 'long')
  assert.equal(glance('right', 'long'), 'Akses cepat')
  assert.equal(glance('right'), 'Daftar PDF')
  assert.equal(glance('up'), 'Buka')
  assert.deepEqual(optionsFor(session, []).short, {})
  glance('right', 'long')
  const place = positionOf(session.shelf)
  assert.ok(place.top > 0)

  glance('up', 'long')
  assert.equal(glance('left'), 'Tanya PDF')
  assert.equal(draftText(session), '')
  session = reduce(session, { type: 'pickWord', word: 'berapa' })
  glance('up', 'long')
  glance('up')
  glance('right')
  const { id } = session.reply!
  const block = { type: 'text', title: '', body: 'Sekitar 29,5 hari.', source: 3 } as const
  session = reduce(session, { type: 'received', id, block })
  session = reduce(session, { type: 'finished', id })
  glance('up', 'long')
  assert.equal(glance('left'), 'Buka hlm. 3')
  assert.equal(positionOf(session.shelf).page, 2)
  glance('up', 'long')
  assert.equal(glance('right', 'long'), 'Posisi semula')
  assert.deepEqual(positionOf(session.shelf), place)

  // Holding left steps back to the first part, then leaves for the list and quick access.
  while (optionsFor(session, []).long.left?.label === 'Sebelumnya') glance('left', 'long')
  assert.equal(glance('left', 'long'), 'Ke daftar')
  assert.equal(glance('left', 'long'), 'Kembali')
  assert.equal(session.screen, 'quick')
  assert.equal(draftText(session), 'halo')
  assert.equal(session.reply, null)
  assert.equal(session.turns.length, 0)
})
