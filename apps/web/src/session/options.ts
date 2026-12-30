import type { Block } from '../chat/blocks.ts'
import { maxTidyChars } from '../chat/tidy.ts'
import { currentDocument, hasPage, stepped } from '../documents/shelf.ts'
import { maxQueryChars } from '../search/results.ts'
import type { Available, Direction } from '../interaction/select-gesture.ts'
import { jumpParts, maxVideoQueryChars, seekTarget, timeText } from '../videos/videos.ts'
import { groupDetail, groupLabels, letterAt, subgroupLabel } from '../keyboard/letter-groups.ts'
import {
  documentReply,
  draftText,
  replyPages,
  webSourceOf,
  type Action,
  type Area,
  type Search,
  type Session,
} from './session.ts'

// 'center' is one look at the middle. 'full' also measures the glances to each side.
export type Recalibrate = { type: 'recalibrate'; method: 'center' | 'full' }
export type Option = { label: string; detail?: string; action: Action | Recalibrate }
export type Options = {
  short: Partial<Record<Direction, Option>>
  long: Partial<Record<Direction, Option>>
}

export const directions = ['left', 'up', 'right'] as const

const go = (label: string, area: Area): Option => ({ label, action: { type: 'go', area } })

// Screens outside Vision AI. Percakapan and IoT are not built yet, so they only lead back.
export const areaOptions: Record<Exclude<Area, 'vision'>, Options> = {
  home: {
    short: {
      left: go('Percakapan', 'talk'),
      up: go('Vision AI', 'vision'),
      right: go('Kontrol IoT', 'iot'),
    },
    long: {},
  },
  talk: { short: { up: go('Beranda', 'home') }, long: {} },
  iot: { short: { up: go('Beranda', 'home') }, long: {} },
}

// The single source for what each gesture does. The screen renders it and the filter obeys it.
export function optionsFor(session: Session, candidates: readonly string[]): Options {
  const { path, reply } = session
  const show = (label: string, screen: Session['screen']): Option => ({
    label,
    action: { type: 'show', screen },
  })

  switch (session.screen) {
    case 'type': {
      const word = candidates.at(session.suggestion % (candidates.length || 1))
      const long: Options['long'] = {
        up: show('Menu', session.documentId || session.isVideo ? 'questionMenu' : 'menu'),
      }
      if (path.length > 0) long.left = { label: 'Mundur', action: { type: 'back' } }
      else if (!isDraftEmpty(session))
        long.left = { label: 'Hapus huruf', action: { type: 'back' } }
      if (word) long.right = { label: `Pakai ${word}`, action: { type: 'pickWord', word } }
      return { short: forEachDirection((side) => keyOption(path, side)), long }
    }
    case 'menu':
      return {
        short: {
          left: isDraftEmpty(session)
            ? reply
              ? show('Jawaban', answerScreen(session))
              : undefined
            : show('Tinjau', 'review'),
          up: show('Kembali', 'type'),
          right: show('Lainnya', 'moreMenu'),
        },
        long: {
          left:
            candidates.length > 1
              ? { label: 'Saran lain', action: { type: 'nextSuggestion' } }
              : undefined,
          right: show('Alat', 'tools'),
        },
      }
    case 'tools':
      return {
        short: {
          left: { label: 'Video', action: { type: 'startVideo' } },
          up: show('Kembali', 'type'),
          right: currentDocument(session.shelf) && show('PDF', 'shelf'),
        },
        long: {},
      }
    case 'moreMenu':
      return {
        short: {
          left: { label: 'Istirahat', action: { type: 'rest' } },
          up: show('Kembali', 'type'),
          right: { label: 'Pusatkan ulang', action: { type: 'recalibrate', method: 'center' } },
        },
        long: {
          left: { label: 'Beranda', action: { type: 'go', area: 'home' } },
          right: { label: 'Kalibrasi lengkap', action: { type: 'recalibrate', method: 'full' } },
        },
      }
    case 'review': {
      if (session.isVideo) {
        const query = draftText(session)
        return {
          short: {
            left:
              query.length <= maxVideoQueryChars
                ? { label: 'Cari', action: { type: 'searchVideos', query } }
                : undefined,
            up: show('Kembali', 'type'),
            right: { label: 'Hapus kata', action: { type: 'eraseWord' } },
          },
          long: {},
        }
      }
      const long: Options['long'] = {}
      // Never on Kirim's side: a hold released too early must not send the draft.
      if (session.untidied) long.up = { label: 'Draf semula', action: { type: 'restoreDraft' } }
      else if (draftText(session).length <= maxTidyChars)
        long.up = { label: 'Rapikan, kirim ke AI', action: { type: 'tidy' } }
      long.right = searchOption(draftText(session), 'review')
      return {
        short: {
          left: { label: 'Kirim', action: { type: 'send' } },
          up: show('Kembali', 'type'),
          right: { label: 'Hapus kata', action: { type: 'eraseWord' } },
        },
        long,
      }
    }
    case 'searchReview': {
      const isDraft = session.search?.from === 'review'
      return {
        short: {
          left: { label: 'Cari', action: { type: 'search' } },
          up: show('Batal', session.search?.from ?? 'type'),
          // Editing an old question replaces the draft, so an unfinished one is never lost.
          right:
            isDraft || isDraftEmpty(session)
              ? { label: 'Sunting', action: { type: 'editSearch' } }
              : undefined,
        },
        long: {},
      }
    }
    case 'source':
      return { short: { up: show('Kembali', 'reading') }, long: {} }
    case 'tidying':
      return { short: { up: show('Batal', 'review') }, long: {} }
    case 'suggestions':
      return {
        short: {
          left: { label: 'Pakai', action: { type: 'acceptSentence' } },
          up: show('Draf asli', 'review'),
          right:
            session.tidy && session.tidy.sentences.length > 1
              ? { label: 'Usulan lain', action: { type: 'nextSentence' } }
              : undefined,
        },
        long: {},
      }
    case 'noSuggestion':
      return {
        short: {
          left: { label: 'Coba lagi', action: { type: 'tidy' } },
          up: show('Kembali', 'review'),
        },
        long: {},
      }
    case 'confirm':
      return {
        short: {
          left: { label: 'Kirim', action: { type: 'sendProposal' } },
          up: show('Kembali', 'reading'),
          // Editing replaces the draft, so an unfinished one is never lost to a suggestion.
          right: isDraftEmpty(session)
            ? { label: 'Sunting', action: { type: 'editProposal' } }
            : undefined,
        },
        long: {},
      }

    case 'waiting':
      return { short: {}, long: { up: show('Menu', 'waitingMenu') } }
    case 'waitingMenu':
      return {
        short: {
          left: { label: 'Hentikan', action: { type: 'stop' } },
          up: show('Kembali', answerScreen(session)),
          right: { label: 'Sunting', action: { type: 'edit' } },
        },
        long: {},
      }
    case 'reading': {
      const pages = replyPages(session)
      const last = pages.length - 1
      const block = pages[session.page]?.block
      const menu =
        block?.type === 'clarify' ? show('Opsi lain', 'clarifyMenu') : show('Menu', 'readingMenu')
      const isStreaming = reply?.status === 'streaming'
      return {
        short: answerGlances(session, block),
        long: {
          left:
            session.page > 0
              ? { label: 'Sebelumnya', action: { type: 'turnPage', by: -1 } }
              : undefined,
          up: isStreaming ? show('Menu', 'waitingMenu') : menu,
          right:
            session.page < last
              ? { label: 'Berikutnya', action: { type: 'turnPage', by: 1 } }
              : undefined,
        },
      }
    }
    case 'clarifyMenu': {
      const pages = replyPages(session)
      const other = ([1, -1] as const).find(
        (by) => pages[session.page + by]?.block.type === 'clarify',
      )
      return {
        short: {
          left: other && { label: 'Pilihan lain', action: { type: 'turnPage', by: other } },
          up: show('Kembali', 'reading'),
          right: isDraftEmpty(session) ? { label: 'Sunting', action: { type: 'edit' } } : undefined,
        },
        long: {},
      }
    }
    case 'readingMenu':
      if (session.documentId) return documentAnswerMenu(session)
      return {
        short: {
          left:
            reply?.status === 'done'
              ? { label: 'Istirahat', action: { type: 'rest' } }
              : { label: 'Coba lagi', action: { type: 'retry' } },
          up: show('Kembali', 'reading'),
          right: { label: 'Tanya lagi', action: { type: 'askAgain' } },
        },
        long: {
          left: webSourceOf(session) && show('Lihat sumber', 'source'),
          right: searchAgain(session),
        },
      }
    case 'failed':
      return {
        short: {
          left: { label: 'Coba lagi', action: { type: 'retry' } },
          up: show('Tanya lain', 'type'),
          right: { label: 'Sunting', action: { type: 'edit' } },
        },
        long: {},
      }
    case 'shelf': {
      const { index, library } = session.shelf
      return {
        short: {
          left: index > 0 ? { label: 'Sebelumnya', action: { type: 'browse', by: -1 } } : undefined,
          up: show('Buka', 'document'),
          right:
            index < library.length - 1
              ? { label: 'Berikutnya', action: { type: 'browse', by: 1 } }
              : undefined,
        },
        long: { up: show('Ke chat', 'type') },
      }
    }
    case 'document':
      return {
        short: {},
        long: {
          left: step(session, 'turnPart', -1, 'Sebelumnya'),
          up: show('Menu', 'documentMenu'),
          right: step(session, 'turnPart', 1, 'Berikutnya'),
        },
      }
    case 'documentMenu':
      return {
        short: {
          left: currentDocument(session.shelf)?.isReadable
            ? { label: 'Tanya PDF', action: { type: 'askDocument' } }
            : undefined,
          up: show('Kembali', 'document'),
          right: show('Lainnya', 'documentMore'),
        },
        long: {
          left: session.isCited
            ? show('Ke jawaban', 'reading')
            : documentReply(session)
              ? { label: 'Jawaban', action: { type: 'showDocumentAnswer' } }
              : undefined,
          right: session.shelf.returnTo
            ? { label: 'Posisi semula', action: { type: 'returnToPlace' } }
            : undefined,
        },
      }
    case 'documentMore':
      return {
        short: {
          left: show('Tampilan', 'documentZoom'),
          up: show('Kembali', 'documentMenu'),
          right: { label: 'Ke daftar', action: { type: 'leaveDocument' } },
        },
        long: {},
      }
    case 'documentZoom':
      return {
        short: {
          left: step(session, 'zoom', -1, 'Perkecil'),
          up: show('Ke bacaan', 'document'),
          right: step(session, 'zoom', 1, 'Perbesar'),
        },
        long: {},
      }
    case 'documentFailed':
      return {
        short: {
          left: show('Coba lagi', 'document'),
          up: { label: 'Ke daftar', action: { type: 'leaveDocument' } },
          right: session.isCited ? show('Ke jawaban', 'reading') : undefined,
        },
        long: {},
      }
    case 'questionMenu': {
      const isEmpty = isDraftEmpty(session)
      const back = session.isVideo
        ? session.videos.results.length > 0
          ? show('Ke hasil', 'videoResults')
          : undefined
        : show('Ke PDF', 'document')
      return {
        short: {
          left: isEmpty ? back : show('Tinjau', 'review'),
          up: show('Kembali', 'type'),
          right: session.isVideo
            ? { label: 'Ke chat', action: { type: 'openChat' } }
            : { label: 'Istirahat', action: { type: 'rest' } },
        },
        long: { left: isEmpty ? undefined : back },
      }
    }
    case 'videoSearching':
      return { short: { up: show('Batal', 'review') }, long: {} }
    case 'videoResults': {
      const { index, results } = session.videos
      return {
        short: {
          left:
            index > 0
              ? { label: 'Sebelumnya', action: { type: 'browseVideos', by: -1 } }
              : undefined,
          up: { label: 'Putar', action: { type: 'openVideo' } },
          right:
            index < results.length - 1
              ? { label: 'Berikutnya', action: { type: 'browseVideos', by: 1 } }
              : undefined,
        },
        long: { up: show('Menu', 'videoMenu') },
      }
    }
    case 'videoMenu':
      return {
        short: {
          left: show('Ubah kueri', 'type'),
          up: show('Kembali', 'videoResults'),
          right: { label: 'Ke chat', action: { type: 'openChat' } },
        },
        long: {},
      }
    case 'noVideos':
      return {
        short: { up: show('Kembali', 'tools'), right: show('Sunting', 'type') },
        long: {},
      }
    case 'videoSearchFailed':
      return {
        short: {
          left: {
            label: 'Coba lagi',
            action: { type: 'searchVideos', query: session.videos.query },
          },
          up: show('Kembali', 'tools'),
          right: show('Sunting', 'type'),
        },
        long: {},
      }
    case 'player':
      return { short: {}, long: { up: { label: 'Kontrol', action: { type: 'pause' } } } }
    case 'pausing':
      return { short: {}, long: {} }
    case 'pauseFailed':
      return {
        short: {
          left: { label: 'Coba jeda', action: { type: 'pause' } },
          up: show('Tutup kontrol', 'player'),
          right: leaveVideo(session),
        },
        long: {},
      }
    case 'controls':
      return {
        short: {
          left: session.videos.duration > 0 ? show('Geser waktu', 'seek') : undefined,
          up: {
            label: session.videos.status === 'ended' ? 'Putar ulang' : 'Lanjutkan',
            action: { type: 'play' },
          },
          right: leaveVideo(session),
        },
        long: {},
      }
    case 'seek':
      return {
        short: {
          left: seekOption(session, -10, 'Mundur 10 dtk'),
          up: show('Ke kontrol', 'controls'),
          right: seekOption(session, 10, 'Maju 10 dtk'),
        },
        long: {
          left: seekOption(session, -60, 'Mundur 1 mnt'),
          right: seekOption(session, 60, 'Maju 1 mnt'),
          up:
            session.videos.duration > 0
              ? { label: 'Lompat', action: { type: 'startJump' } }
              : undefined,
        },
      }
    case 'jump': {
      const parts = jumpParts(session.videos)
      const names = ['Awal', 'Tengah', 'Akhir']
      return {
        short: forEachDirection((_, part) => ({
          label: names[part],
          detail: parts[part].map(timeText).join('–'),
          action: { type: 'jump', part },
        })),
        long: {
          left:
            session.videos.jumps.length > 0
              ? { label: 'Mundur', action: { type: 'jumpBack' } }
              : undefined,
          up: show('Selesai', 'seek'),
        },
      }
    }
    case 'playBlocked':
      return {
        short: {
          left: { label: 'Tanpa suara', action: { type: 'playMuted' } },
          up: { label: 'Coba lagi', action: { type: 'play' } },
          right: leaveVideo(session),
        },
        long: {},
      }
    case 'playFailed':
      return {
        short: {
          left: {
            label: 'Coba lagi',
            action: { type: 'openVideo', suggested: session.videos.suggested },
          },
          up: leaveVideo(session),
          right: session.videos.suggested ? undefined : show('Ubah kueri', 'type'),
        },
        long: {},
      }
    case 'rest':
      return { short: {}, long: { up: show('Selesai istirahat', 'restMenu') } }
    case 'restMenu':
      return {
        short: {
          left: { label: 'Lanjut', action: { type: 'resume' } },
          up: show('Tetap istirahat', 'rest'),
        },
        long: {},
      }
  }
}

// What a short glance does on each kind of block. Plain reading offers nothing.
function answerGlances(session: Session, block: Block | undefined): Options['short'] {
  const propose = (option: { label: string; ask: string } | undefined): Option | undefined =>
    option && { label: option.label, action: { type: 'propose', question: option.ask } }
  switch (block?.type) {
    case 'choices':
      return forEachDirection((_, index) => propose(block.options.at(index)))
    case 'clarify':
      return {
        left: propose(block.options.at(0)),
        // Back to the question, unless that would replace an unfinished draft.
        up: { label: 'Kembali', action: { type: isDraftEmpty(session) ? 'edit' : 'askAgain' } },
        right: propose(block.options.at(1)),
      }
    case 'video':
      return {
        up: { label: 'Putar', action: { type: 'openVideo', suggested: block.video } },
      }
    case 'document':
      return {
        up: hasPage(session.shelf, block.id, block.page)
          ? {
              label: `Buka hlm. ${block.page}`,
              action: { type: 'openCited', id: block.id, number: block.page },
            }
          : undefined,
      }
    default:
      return {}
  }
}

function isDraftEmpty(session: Session) {
  return !draftText(session)
}

// The key on one side: a group of nine, then three, then a single character.
function keyOption(path: Session['path'], side: Direction): Option {
  const action = { type: 'key', group: side } as const
  if (path.length === 0) return { label: groupLabels[side], detail: groupDetail(side), action }
  if (path.length === 1) return { label: subgroupLabel(path[0], side), action }
  const character = letterAt(path[0], path[1], side)
  return { label: character === ' ' ? 'Spasi' : character.toUpperCase(), action }
}

// Back to where the video was chosen.
function leaveVideo({ videos }: Session): Option {
  return videos.suggested
    ? { label: 'Ke jawaban', action: { type: 'show', screen: 'reading' } }
    : { label: 'Ke hasil', action: { type: 'show', screen: 'videoResults' } }
}

function step(
  { shelf }: Session,
  type: 'turnPart' | 'zoom',
  by: 1 | -1,
  label: string,
): Option | undefined {
  return stepped(shelf, type, by) ? { label, action: { type, by } } : undefined
}

function seekOption({ videos }: Session, seconds: number, label: string): Option | undefined {
  return seekTarget(videos, seconds) === null
    ? undefined
    : { label, action: { type: 'seekBy', seconds } }
}

function searchOption(query: string, from: Search['from']): Option | undefined {
  if (query.length > maxQueryChars) return undefined
  return { label: 'Cari di web', action: { type: 'prepareSearch', query, from } }
}

// The same question again, this time on the web. It still has to be approved.
function searchAgain({ reply }: Session) {
  return reply && !reply.isWeb ? searchOption(reply.question, 'readingMenu') : undefined
}

function documentAnswerMenu(session: Session): Options {
  const source = replyPages(session)[session.page]?.block.source
  const toDocument: Option = { label: 'Ke PDF', action: { type: 'show', screen: 'document' } }
  let main: Option | undefined
  if (session.reply?.status !== 'done') main = { label: 'Coba lagi', action: { type: 'retry' } }
  else if (typeof source === 'number')
    main = { label: `Buka hlm. ${source}`, action: { type: 'openPage', number: source } }
  else if (webSourceOf(session))
    main = { label: 'Lihat sumber', action: { type: 'show', screen: 'source' } }
  return {
    short: {
      left: main ?? toDocument,
      up: { label: 'Kembali', action: { type: 'show', screen: 'reading' } },
      right: { label: 'Tanya lagi', action: { type: 'askAgain' } },
    },
    long: { left: main && toDocument, right: searchAgain(session) },
  }
}

export function availableGestures({ short, long }: Options): Available {
  return {
    short: directions.filter((direction) => short[direction]),
    long: directions.filter((direction) => long[direction]),
  }
}

function answerScreen(session: Session): Session['screen'] {
  if (replyPages(session).length > 0) return 'reading'
  return session.reply?.status === 'streaming' ? 'waiting' : 'failed'
}

function forEachDirection(
  build: (direction: Direction, index: number) => Option | undefined,
): Partial<Record<Direction, Option>> {
  return Object.fromEntries(
    directions.map((direction, index) => [direction, build(direction, index)]),
  )
}
