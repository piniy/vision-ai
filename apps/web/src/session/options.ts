import type { Block } from '../chat/blocks.ts'
import { maxTidyChars } from '../chat/tidy.ts'
import { digitChoices, parentSet } from '../keyboard/digit-groups.ts'
import { presetLabels, presets, type Preset } from '../gaze/gaze-settings.ts'
import { currentDocument, hasPage, positionOf, stepped } from '../documents/shelf.ts'
import { maxQueryChars } from '../search/results.ts'
import type { Available, Direction } from '../interaction/select-gesture.ts'
import { jumpParts, maxVideoQueryChars, resumeSeconds, seekTarget, timeText } from '../videos/videos.ts'
import { groupDetail, groupLabels, letterAt, subgroupLabel } from '../keyboard/letter-groups.ts'
import {
  answerScreen,
  documentReply,
  draftText,
  lastAnswer,
  overlayScreens,
  replyPages,
  webSourceOf,
  type Action,
  type Area,
  type Search,
  type Session,
} from './session.ts'

// 'center' is one look at the middle. 'full' also measures the glances to each side.
export type Recalibrate = { type: 'recalibrate'; method: 'center' | 'full' }
// Stored outside the session, so the screen applies these itself.
export type SettingsChange = { type: 'toggleReturn' } | { type: 'savePreset'; preset: Preset }
export type Option = {
  label: string
  detail?: string
  action: Action | Recalibrate | SettingsChange
}
export type Options = {
  short: Partial<Record<Direction, Option>>
  long: Partial<Record<Direction, Option>>
}

// False for what the screen applies itself, outside the session.
export function isSessionAction(action: Option['action']): action is Action {
  return !['recalibrate', 'toggleReturn', 'savePreset'].includes(action.type)
}

export const directions = ['left', 'up', 'right'] as const

const go = (label: string, area: Area): Option => ({ label, action: { type: 'go', area } })

const panel: Option = { label: 'Panel', action: { type: 'openPanel' } }
const quick: Option = { label: 'Akses cepat', action: { type: 'openQuick' } }

// Holding up always means something else on these screens, or nothing may interrupt them.
const withoutPanel: readonly Session['screen'][] = [
  'pausing',
  'rest',
  'restMenu',
  ...overlayScreens,
]

// Screens without the keyboard. IoT is not built yet, so it only leads back.
const areaOptions: Record<Exclude<Area, 'vision' | 'talk'>, Options> = {
  home: {
    short: {
      left: go('Percakapan', 'talk'),
      up: go('Vision AI', 'vision'),
      right: go('Kontrol IoT', 'iot'),
    },
    long: {},
  },
  iot: { short: { up: go('Beranda', 'home') }, long: {} },
}

// The single source for what each gesture does. The screen renders it and the filter obeys it.
export function optionsFor(session: Session, candidates: readonly string[]): Options {
  const { screen, area } = session
  const isEverywhere = withoutPanel.includes(screen) && screen !== 'pausing'
  const options =
    area === 'vision' || area === 'talk' || isEverywhere
      ? screenOptions(session, candidates)
      : areaOptions[area]
  // A screen without its own menu goes straight to the panel.
  if (options.long.up || withoutPanel.includes(screen)) return options
  return { short: options.short, long: { ...options.long, up: panel } }
}

function screenOptions(session: Session, candidates: readonly string[]): Options {
  const { path, reply } = session
  const show = (label: string, screen: Session['screen']): Option => ({
    label,
    action: { type: 'show', screen },
  })

  switch (session.screen) {
    case 'type': {
      const word = candidates.at(0)
      const long: Options['long'] = {
        up: show('Menu', 'menu'),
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
          left: candidates.length > 1 ? show('Saran lain', 'words') : undefined,
          up: isDraftEmpty(session) ? undefined : show('Tinjau', 'review'),
          right: show('Angka', 'digits'),
        },
        long: {
          left: show('Kembali', 'type'),
          right: session.isSpeech ? undefined : menuExit(session),
        },
      }
    case 'words': {
      // The first word is already offered on the typing screen.
      const first = 1 + session.wordPage * directions.length
      return {
        short: forEachDirection((_, index) => {
          const word = candidates.at(first + index)
          return word ? { label: word, action: { type: 'pickWord', word } } : undefined
        }),
        long: {
          left: show('Kembali', 'menu'),
          right:
            candidates.length > first + directions.length
              ? { label: 'Kata berikutnya', action: { type: 'moreWords' } }
              : undefined,
        },
      }
    }
    case 'digits': {
      const { digitSet } = session
      const choices = digitChoices(digitSet)
      let back: Option = show('Kembali', 'menu')
      if (digitSet)
        back = { label: 'Kembali', action: { type: 'digit', choice: parentSet(digitSet) } }
      else if (!isDraftEmpty(session)) back = { label: 'Hapus', action: { type: 'back' } }
      return {
        short: forEachDirection((_, index) => {
          const choice = choices.at(index)
          if (!choice) return undefined
          const label = choice.length > 1 ? `${choice[0]}–${choice.at(-1)}` : choice
          return { label, action: { type: 'digit', choice } }
        }),
        long: { left: back, up: show('Selesai', 'type') },
      }
    }
    case 'quick':
      return quickAccess(session)
    case 'panel':
      return {
        short: {
          left: { label: 'Istirahat', action: { type: 'rest' } },
          up: go('Beranda', 'home'),
          right: show('Setting', 'settings'),
        },
        long: {
          left: { label: 'Tutup', action: { type: 'closePanel' } },
          up: quick,
          right: { label: 'Pusatkan ulang', action: { type: 'recalibrate', method: 'center' } },
        },
      }
    case 'settings':
      return {
        short: {
          left: show('Sensitivitas', 'sensitivity'),
          up: { label: 'Tanpa kembali ke tengah', action: { type: 'toggleReturn' } },
          right: show('Kalibrasi', 'calibration'),
        },
        long: { left: show('Kembali', 'panel') },
      }
    case 'sensitivity':
      return {
        short: forEachDirection((_, index) => ({
          label: presetLabels[presets[index]],
          action: { type: 'tryPreset', preset: presets[index] },
        })),
        long: { left: show('Kembali', 'settings') },
      }
    // Practice keys. Reaching any of them shows that the new sensitivity is usable.
    case 'trial':
      return {
        short: forEachDirection(() => ({ label: 'Coba', action: { type: 'endTrial' } })),
        long: {},
      }
    case 'trialConfirm': {
      const preset = session.trial ?? 'normal'
      return {
        short: {
          left: { label: 'Pakai', action: { type: 'savePreset', preset } },
          up: show('Batal', 'sensitivity'),
          right: { label: 'Coba lagi', action: { type: 'tryPreset', preset } },
        },
        long: {},
      }
    }
    case 'calibration':
      return {
        short: {
          left: { label: 'Pusatkan ulang', action: { type: 'recalibrate', method: 'center' } },
          right: { label: 'Kalibrasi lengkap', action: { type: 'recalibrate', method: 'full' } },
        },
        long: { left: show('Kembali', 'settings') },
      }
    case 'review': {
      const text = draftText(session)
      const { documentId } = session
      const back = show('Kembali', 'type')
      const short: Options['short'] = { left: show('Ubah', 'type') }
      if (session.isSpeech) {
        short.right = { label: 'Bacakan', action: { type: 'speak' } }
        return { short, long: { left: back } }
      }
      // What the text is for is chosen here, after typing it.
      if (!documentId && text.length <= maxVideoQueryChars)
        short.up = { label: 'Cari video', action: { type: 'searchVideos', query: text } }
      short.right = { label: documentId ? 'Tanya PDF' : 'Tanya AI', action: { type: 'send' } }
      return { short, long: { left: back, up: show('Menu', 'reviewMenu') } }
    }
    // Both send the text out, so they sit behind one more step.
    case 'reviewMenu': {
      const text = draftText(session)
      let tidy: Option | undefined
      if (session.untidied) tidy = { label: 'Draf semula', action: { type: 'restoreDraft' } }
      else if (text.length <= maxTidyChars)
        tidy = { label: 'Rapikan, kirim ke AI', action: { type: 'tidy' } }
      return {
        short: { left: searchOption(text, 'review'), right: tidy },
        long: { left: show('Kembali', 'review') },
      }
    }
    case 'searchReview': {
      const isDraft = session.search?.from === 'review'
      return {
        short: {
          // Editing an old question replaces the draft, so an unfinished one is never lost.
          left:
            isDraft || isDraftEmpty(session)
              ? { label: 'Ubah', action: { type: 'editSearch' } }
              : undefined,
          right: { label: 'Cari', action: { type: 'search' } },
        },
        long: { left: show('Batal', session.search?.from ?? 'type') },
      }
    }
    case 'speaking':
      return { short: {}, long: { left: show('Hentikan', 'review') } }
    case 'spoken':
      return {
        short: {
          left: show('Ubah', 'type'),
          up: { label: 'Kalimat baru', action: { type: 'newSentence' } },
          right: { label: 'Ulangi', action: { type: 'speak' } },
        },
        long: {},
      }
    case 'speechFailed':
      return {
        short: {
          left: show('Ubah', 'type'),
          right: { label: 'Coba lagi', action: { type: 'speak' } },
        },
        long: {},
      }
    case 'source':
      return { short: {}, long: { left: show('Kembali', 'reading') } }
    case 'tidying':
      return { short: {}, long: { left: show('Batal', 'review') } }
    case 'suggestions':
      return {
        short: {
          left: show('Draf asli', 'review'),
          up:
            session.tidy && session.tidy.sentences.length > 1
              ? { label: 'Usulan lain', action: { type: 'nextSentence' } }
              : undefined,
          right: { label: 'Pakai', action: { type: 'acceptSentence' } },
        },
        long: { left: show('Kembali', 'review') },
      }
    case 'noSuggestion':
      return {
        short: {
          left: show('Draf asli', 'review'),
          right: { label: 'Coba lagi', action: { type: 'tidy' } },
        },
        long: { left: show('Kembali', 'review') },
      }
    case 'confirm':
      return {
        short: {
          // Editing replaces the draft, so an unfinished one is never lost to a suggestion.
          left: isDraftEmpty(session)
            ? { label: 'Ubah', action: { type: 'editProposal' } }
            : undefined,
          right: { label: 'Kirim', action: { type: 'sendProposal' } },
        },
        long: { left: show('Batal', 'reading') },
      }

    case 'waiting':
      return { short: {}, long: { up: show('Menu', 'waitingMenu') } }
    case 'waitingMenu':
      return {
        short: {
          left: { label: 'Sunting', action: { type: 'edit' } },
          right: { label: 'Hentikan', action: { type: 'stop' } },
        },
        long: { left: show('Kembali', answerScreen(session)) },
      }
    case 'reading': {
      const pages = replyPages(session)
      const last = pages.length - 1
      const block = pages[session.page]?.block
      const isStreaming = reply?.status === 'streaming'
      return {
        short: answerGlances(session, block),
        long: {
          left:
            session.page > 0
              ? { label: 'Sebelumnya', action: { type: 'turnPage', by: -1 } }
              : { label: 'Kembali', action: { type: 'askAgain' } },
          up: show('Menu', isStreaming ? 'waitingMenu' : 'readingMenu'),
          right:
            session.page < last
              ? { label: 'Berikutnya', action: { type: 'turnPage', by: 1 } }
              : undefined,
        },
      }
    }
    case 'readingMenu':
      if (session.documentId) return documentAnswerMenu(session)
      return {
        short: {
          left:
            reply?.status === 'done'
              ? searchAgain(session)
              : { label: 'Coba lagi', action: { type: 'retry' } },
          up: webSourceOf(session) && show('Lihat sumber', 'source'),
          right: { label: 'Tanya lagi', action: { type: 'askAgain' } },
        },
        long: { left: show('Kembali', 'reading') },
      }
    case 'failed':
      return {
        short: {
          left: { label: 'Sunting', action: { type: 'edit' } },
          right: { label: 'Coba lagi', action: { type: 'retry' } },
        },
        long: { left: { label: 'Kembali', action: { type: 'askAgain' } } },
      }
    case 'shelf': {
      const { index, library } = session.shelf
      return {
        short: {
          left: index > 0 ? { label: 'Sebelumnya', action: { type: 'browse', by: -1 } } : undefined,
          up: { label: 'Buka', action: { type: 'openDocument' } },
          right:
            index < library.length - 1
              ? { label: 'Berikutnya', action: { type: 'browse', by: 1 } }
              : undefined,
        },
        long: { left: { label: 'Kembali', action: { type: 'openQuick' } } },
      }
    }
    case 'document':
      return {
        short: {},
        long: {
          left: step(session, 'turnPart', -1, 'Sebelumnya') ?? {
            label: 'Ke daftar',
            action: { type: 'leaveDocument' },
          },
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
          up: show('Tampilan', 'documentZoom'),
          right: session.isCited
            ? show('Ke jawaban', 'reading')
            : documentReply(session)
              ? { label: 'Jawaban', action: { type: 'showDocumentAnswer' } }
              : undefined,
        },
        long: {
          left: show('Kembali', 'document'),
          right: session.shelf.returnTo
            ? { label: 'Posisi semula', action: { type: 'returnToPlace' } }
            : undefined,
        },
      }
    case 'documentZoom':
      return {
        short: {
          left: step(session, 'zoom', -1, 'Perkecil'),
          right: step(session, 'zoom', 1, 'Perbesar'),
        },
        long: { left: show('Ke bacaan', 'document') },
      }
    case 'documentFailed':
      return {
        short: {
          left: { label: 'Ke daftar', action: { type: 'leaveDocument' } },
          right: show('Coba lagi', 'document'),
        },
        long: {
          left: session.isCited
            ? show('Ke jawaban', 'reading')
            : { label: 'Kembali', action: { type: 'leaveDocument' } },
        },
      }
    case 'videoSearching':
      return { short: {}, long: { left: show('Batal', 'review') } }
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
        long: { left: toDraft(session, 'Kembali'), up: show('Menu', 'videoMenu') },
      }
    }
    case 'videoMenu':
      return {
        short: {
          left: editQuery(session),
          right: toDraft(session, 'Tanya AI'),
        },
        long: { left: show('Kembali', 'videoResults') },
      }
    case 'noVideos':
    case 'videoSearchFailed':
      return {
        short: {
          left: editQuery(session),
          right: {
            label: 'Coba lagi',
            action: { type: 'searchVideos', query: session.videos.query },
          },
        },
        long: { left: toDraft(session, 'Kembali') },
      }
    case 'player':
      return { short: {}, long: { up: { label: 'Kontrol', action: { type: 'pause' } } } }
    case 'pausing':
      return { short: {}, long: {} }
    case 'pauseFailed':
      return {
        short: {
          up: show('Tutup kontrol', 'player'),
          right: { label: 'Coba jeda', action: { type: 'pause' } },
        },
        long: { left: leaveVideo(session) },
      }
    case 'controls':
      return {
        short: {
          left: session.videos.duration > 0 ? show('Geser waktu', 'seek') : undefined,
          up: playOption(session),
          right: seekOption(session, -10, 'Ulang 10 dtk'),
        },
        long: { left: leaveVideo(session) },
      }
    case 'seek':
      return {
        short: {
          left: seekOption(session, -10, 'Mundur 10 dtk'),
          right: seekOption(session, 10, 'Maju 10 dtk'),
        },
        long: {
          left: show('Ke kontrol', 'controls'),
          up:
            session.videos.duration > 0
              ? { label: 'Lompat', action: { type: 'startJump' } }
              : undefined,
          right: playOption(session),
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
              : show('Kembali', 'seek'),
          up: show('Selesai', 'seek'),
        },
      }
    }
    case 'playBlocked':
      return {
        short: {
          left: { label: 'Tanpa suara', action: { type: 'playMuted' } },
          right: { label: 'Coba lagi', action: { type: 'play' } },
        },
        long: { left: leaveVideo(session) },
      }
    case 'playFailed':
      return {
        short: {
          left: session.videos.suggested ? undefined : editQuery(session),
          right: { label: 'Coba lagi', action: { type: 'play' } },
        },
        long: { left: leaveVideo(session) },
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
    case 'clarify': {
      const pages = replyPages(session)
      const other = ([1, -1] as const).find(
        (by) => pages[session.page + by]?.block.type === 'clarify',
      )
      return {
        left: propose(block.options.at(0)),
        up: other && { label: 'Kandidat lain', action: { type: 'turnPage', by: other } },
        right: propose(block.options.at(1)),
      }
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

// Where the typing menu leads, which depends on what the draft is for.
function menuExit({ documentId }: Session): Option {
  return documentId ? { label: 'Ke PDF', action: { type: 'show', screen: 'document' } } : quick
}

// Picks up where each thing was left. Without a history it leads to where one starts.
function quickAccess(session: Session): Options {
  const { shelf, videos } = session
  const answer = lastAnswer(session)
  const hasParts = answer && replyPages(answer).length > 0
  let pdf: Option | undefined
  if (shelf.opened)
    pdf = {
      label: 'PDF terakhir',
      detail: `Halaman ${positionOf(shelf, shelf.opened).page + 1}`,
      action: { type: 'resumeDocument' },
    }
  else if (currentDocument(shelf)) pdf = { label: 'Daftar PDF', action: { type: 'leaveDocument' } }
  return {
    short: {
      left: videos.opened
        ? {
            label: 'Video terakhir',
            detail: timeText(resumeSeconds(videos)),
            action: { type: 'resumeVideo' },
          }
        : { label: 'Cari video', action: { type: 'openChat' } },
      up: answer && {
        label: 'Jawaban terakhir',
        detail: hasParts ? `Bagian ${answer.page + 1}` : undefined,
        action: { type: 'resumeAnswer' },
      },
      right: pdf,
    },
    long: {
      left: {
        label: 'Kembali',
        action: session.isQuickFromPanel
          ? { type: 'show', screen: 'panel' }
          : { type: 'closePanel' },
      },
    },
  }
}

function toDraft(session: Session, label: string): Option {
  return { label, action: { type: 'show', screen: isDraftEmpty(session) ? 'type' : 'review' } }
}

// Another unfinished draft is never replaced by an old query.
function editQuery(session: Session): Option | undefined {
  const isOther = !isDraftEmpty(session) && draftText(session) !== session.videos.query
  return isOther ? undefined : { label: 'Ubah kueri', action: { type: 'editVideoQuery' } }
}

// The key on one side: a group of nine, then three, then a single character.
function keyOption(path: Session['path'], side: Direction): Option {
  const action = { type: 'key', group: side } as const
  if (path.length === 0) return { label: groupLabels[side], detail: groupDetail(side), action }
  if (path.length === 1) return { label: subgroupLabel(path[0], side), action }
  const character = letterAt(path[0], path[1], side)
  return { label: character === ' ' ? 'Spasi' : character.toUpperCase(), action }
}

// Back to where the video was chosen, as long as that is still there.
function leaveVideo(session: Session): Option {
  const { videos } = session
  if (videos.suggested && replyPages(session).length > 0)
    return { label: 'Ke jawaban', action: { type: 'show', screen: 'reading' } }
  return videos.results.length > 0
    ? { label: 'Ke hasil', action: { type: 'show', screen: 'videoResults' } }
    : toDraft(session, 'Kembali')
}

function playOption({ videos }: Session): Option {
  const label = videos.status === 'ended' ? 'Putar ulang' : 'Lanjutkan'
  return { label, action: { type: 'play' } }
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
  let main: Option | undefined
  if (session.reply?.status !== 'done') main = { label: 'Coba lagi', action: { type: 'retry' } }
  else if (typeof source === 'number')
    main = { label: `Buka hlm. ${source}`, action: { type: 'openPage', number: source } }
  else if (webSourceOf(session))
    main = { label: 'Lihat sumber', action: { type: 'show', screen: 'source' } }
  return {
    short: {
      left: main,
      up: { label: 'Ke PDF', action: { type: 'show', screen: 'document' } },
      right: { label: 'Tanya lagi', action: { type: 'askAgain' } },
    },
    long: { left: { label: 'Kembali', action: { type: 'show', screen: 'reading' } } },
  }
}

export function availableGestures({ short, long }: Options): Available {
  return {
    short: directions.filter((direction) => short[direction]),
    long: directions.filter((direction) => long[direction]),
  }
}

function forEachDirection(
  build: (direction: Direction, index: number) => Option | undefined,
): Partial<Record<Direction, Option>> {
  return Object.fromEntries(
    directions.map((direction, index) => [direction, build(direction, index)]),
  )
}
