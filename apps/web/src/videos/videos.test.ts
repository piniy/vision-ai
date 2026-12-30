import assert from 'node:assert/strict'
import test from 'node:test'
import type { Direction } from '../interaction/select-gesture.ts'
import { optionsFor } from '../session/options.ts'
import { draftText, initialSession, reduce, type Session } from '../session/session.ts'
import { emptyVideos, playedShare, timeText } from './videos.ts'
import { readVideoIds, readVideos } from './youtube.ts'

function item(id: string, duration: string, embeddable = true) {
  const snippet = { title: `Fase & gerhana ${id}`, channelTitle: 'Kanal' }
  return { id, snippet, contentDetails: { duration }, status: { embeddable } }
}
const ids = readVideoIds({
  items: [
    { id: { videoId: 'aaaaaaaaaaa' } },
    { id: { videoId: 'bbbbbbbbbbb' } },
    { id: { videoId: 'ccccccccccc' } },
  ],
})
const results = readVideos(
  {
    items: [
      item('ccccccccccc', 'P0D'),
      item('bbbbbbbbbbb', 'PT9S', false),
      item('aaaaaaaaaaa', 'PT1H2M5S'),
    ],
  },
  ids,
)

test('results keep the search order and leave out videos that cannot be embedded', () => {
  assert.deepEqual(
    results.map(({ id, seconds }) => [id, seconds]),
    [
      ['aaaaaaaaaaa', 3_725],
      ['ccccccccccc', null],
    ],
  )
  assert.deepEqual([5, 932, 3_725].map(timeText), ['0:05', '15:32', '1:02:05'])
})

test('the timeline stays inside its track, also before the length is known', () => {
  const share = (seconds: number, duration: number) =>
    playedShare({ ...emptyVideos, seconds, duration })
  assert.deepEqual([share(0, 0), share(25, 100), share(101, 100)], [0, 0.25, 1])
})

test('a video is found, paused, moved and left without losing the card or the chat', () => {
  let session: Session = { ...initialSession, words: ['halo'], screen: 'tools' }
  function glance(direction: Direction, length: 'short' | 'long' = 'short') {
    const option = optionsFor(session, [])[length][direction]
    assert.ok(option, `${session.screen} offers nothing for ${length} ${direction}`)
    if (option.action.type !== 'recalibrate') session = reduce(session, option.action)
    return option.label
  }
  function report(status: 'playing' | 'paused' | 'ended', seconds: number) {
    session = reduce(session, { type: 'playerChanged', status, seconds, duration: 100 })
  }
  glance('left')
  assert.equal(draftText(session), '')
  session = reduce(session, { type: 'pickWord', word: 'fase' })
  glance('up', 'long')
  glance('left')
  assert.equal(glance('left'), 'Cari')
  const late = { type: 'videosFound', id: session.videos.searchId, results } as const
  assert.equal(glance('up'), 'Batal')
  session = reduce(session, late)
  assert.equal(session.screen, 'review')
  glance('left')
  session = reduce(session, { ...late, id: session.videos.searchId })
  assert.equal(optionsFor(session, []).short.left, undefined)
  glance('right')
  assert.equal(optionsFor(session, []).short.right, undefined)

  assert.equal(glance('up'), 'Putar')
  report('playing', 0)
  assert.deepEqual(optionsFor(session, []).short, {})
  glance('up', 'long')
  // Controls wait until the player says that it paused.
  assert.equal(session.screen, 'pausing')
  assert.equal(session.videos.command?.type, 'pause')
  report('paused', 15)
  glance('left')
  glance('left')
  assert.equal(session.videos.seconds, 5)
  // The player may still report the old place for a moment.
  report('paused', 15)
  assert.equal(session.videos.seconds, 5)
  glance('left')
  assert.equal(session.videos.seconds, 0)
  assert.equal(optionsFor(session, []).short.left, undefined)
  glance('right', 'long')
  assert.equal(session.videos.seconds, 60)
  glance('up')
  assert.equal(glance('up'), 'Lanjutkan')
  assert.equal(session.videos.command?.type, 'play')

  glance('up', 'long')
  session = reduce(session, { type: 'pauseTimedOut' })
  assert.equal(glance('left'), 'Coba jeda')
  report('ended', 100)
  assert.equal(optionsFor(session, []).short.up?.label, 'Putar ulang')
  glance('right')
  assert.equal(session.screen, 'videoResults')
  assert.equal(session.videos.index, 1)
  // An event from the player that was just closed changes nothing.
  report('playing', 100)
  assert.equal(session.screen, 'videoResults')

  glance('up', 'long')
  assert.equal(glance('right'), 'Ke chat')
  assert.equal(draftText(session), 'halo')
})

test('jumping splits the timeline in three until the place is close enough', () => {
  let session: Session = {
    ...initialSession,
    screen: 'seek',
    videos: { ...initialSession.videos, status: 'paused', duration: 900 },
  }
  function glance(direction: Direction, length: 'short' | 'long' = 'short') {
    const option = optionsFor(session, [])[length][direction]
    assert.ok(option, `${session.screen} offers nothing for ${length} ${direction}`)
    if (option.action.type !== 'recalibrate') session = reduce(session, option.action)
    return option.label
  }
  assert.equal(glance('up', 'long'), 'Lompat')
  assert.equal(optionsFor(session, []).short.right?.detail, '10:00–15:00')
  glance('right')
  assert.equal(session.videos.seconds, 600)
  assert.deepEqual(session.videos.command, { id: 1, type: 'seek', seconds: 600 })
  // The player pausing at the new place keeps the choice on screen.
  session = reduce(session, {
    type: 'playerChanged',
    status: 'paused',
    seconds: 0,
    duration: 900,
  })
  assert.equal(session.screen, 'jump')
  assert.equal(session.videos.seconds, 600)
  assert.equal(glance('left', 'long'), 'Mundur')
  assert.equal(optionsFor(session, []).short.left?.detail, '0:00–5:00')
  glance('up')
  glance('up')
  glance('up')
  // Parts of this size are left to the ten second steps.
  assert.equal(session.screen, 'seek')
  assert.ok(Math.abs(session.videos.seconds - 433) < 1)
})
