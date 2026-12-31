import {
  ArrowLeft,
  ArrowRight,
  AudioLines,
  Check,
  CircleStop,
  Coffee,
  Crosshair,
  Delete,
  FastForward,
  FileText,
  Globe,
  Hash,
  House,
  Lightbulb,
  Link,
  Menu,
  MessageCircle,
  MessageCircleQuestion,
  PanelTop,
  Pause,
  Pencil,
  Play,
  Plug,
  Power,
  Rewind,
  RotateCcw,
  ScanEye,
  Send,
  Settings,
  Sparkles,
  Timer,
  Undo2,
  Video,
  VolumeX,
  WandSparkles,
  X,
  Zap,
  ZoomIn,
  ZoomOut,
  type LucideIcon,
} from 'lucide-react'
import { answers, pdfPages, pdfs, tidied, videos, words, type Block, type Kind } from './samples'

export type Direction = 'left' | 'up' | 'right'
export const directions: Direction[] = ['left', 'up', 'right']

export type Letter = { id: string; char: string }
export type Screen =
  | 'home' | 'panel' | 'settings' | 'sensitivity' | 'trial' | 'trialConfirm' | 'calibration'
  | 'centering' | 'calibrating'
  | 'rest' | 'restMenu'
  | 'type' | 'menu' | 'words' | 'digits' | 'quick'
  | 'review' | 'reviewMenu' | 'searchReview' | 'tidying' | 'suggestions'
  | 'speaking' | 'spoken'
  | 'waiting' | 'waitingMenu' | 'read' | 'readMenu' | 'source'
  | 'confirm' | 'failed'
  | 'shelf' | 'pdf' | 'pdfMenu' | 'pdfZoom'
  | 'searching' | 'videos' | 'videoMenu' | 'player' | 'controls' | 'seek' | 'jump'
  | 'pdfOpening' | 'playerOpening' | 'buffering' | 'pausing'
  | 'iot' | 'iotMore' | 'iotConfirm'
type Purpose = 'chat' | 'pdf'
export type Session = {
  screen: Screen
  area: 'vision' | 'talk'
  // Who the draft is for. A video search starts from the chat draft.
  purpose: Purpose
  // Unsent text of the places that are not open now.
  drafts: Partial<Record<Purpose | 'talk', Letter[]>>
  // The text that was sent last.
  asked: string
  path: number[]
  digitSet: string
  draft: Letter[]
  // Grows with every typed letter, so a letter that flew to the draft is not claimed back.
  turn: number
  wordPage: number
  page: number
  kind: Kind
  // Parts of the answer that have arrived.
  ready: number
  isCut: boolean
  waited: number
  waitFor: number
  hasAnswer: boolean
  hasResults: boolean
  // What quick access opens again, where it was left.
  openedPdf: number | null
  openedVideo: number | null
  quickFrom: Screen
  searchFrom: Screen
  suggestion: number
  panelFrom: Screen
  preset: number
  trial: number
  needsCenter: boolean
  pdf: number
  pdfPage: number
  part: number
  zoom: number
  isCited: boolean
  // The place in the PDF before a quote was opened.
  pdfReturn: Next | null
  isFromAnswer: boolean
  video: number
  seconds: number
  jumps: [number, number][]
  switches: boolean[]
  chosenSwitch: number
  notice: string
  proposal: string
  // Which target of the full calibration is being looked at.
  step: number
  // Set by hand, to see what a failure looks like.
  willFail: boolean
  failed: Fallible
}
// Work that can fail, then the outcomes that are not a failure of the work itself.
export type Fallible =
  | 'waiting' | 'tidying' | 'searching' | 'speaking' | 'pdfOpening' | 'playerOpening'
  | 'web' | 'noSuggestion' | 'noVideos' | 'playBlocked'
type Next = Partial<Session>
export type Action = { label: string; icon?: LucideIcon; detail?: string; next: Next }
export type Glance = Action | { letters: Letter[][]; label: string; next: Next }
export type Options = Partial<Record<Direction, { short?: Glance; long?: Action }>>

export const presets = ['Rendah', 'Normal', 'Tinggi']
export const start: Session = {
  screen: 'centering', area: 'vision', purpose: 'chat', path: [], digitSet: '', draft: [], turn: 0,
  wordPage: 0, page: 0, kind: 'chat', ready: 0, isCut: false, waited: 0, waitFor: 3, hasAnswer: false, hasResults: false,
  drafts: {}, asked: '', openedPdf: null, openedVideo: null, quickFrom: 'type', searchFrom: 'review',
  suggestion: 0, panelFrom: 'home', preset: 1, trial: 1,
  needsCenter: true, pdf: 0, pdfPage: 0, part: 0, zoom: 2, isCited: false, pdfReturn: null, isFromAnswer: false, video: 0, seconds: 0, jumps: [],
  switches: [false, false, false, false], chosenSwitch: 0, notice: '',
  proposal: '', step: 0, willFail: false, failed: 'waiting',
}
// The middle, then each side.
export const targets = [
  { left: '50%', top: '45%' }, { left: '8%', top: '45%' },
  { left: '50%', top: '10%' }, { left: '92%', top: '45%' },
]
export const targetSeconds = 2
export const isMeasuring = ({ screen }: Session) => screen === 'centering' || screen === 'calibrating'

const withoutPanel: Screen[] = [
  'panel', 'quick', 'settings', 'sensitivity', 'trial', 'trialConfirm', 'calibration', 'rest', 'restMenu',
  'centering', 'calibrating',
]
const alphabet = [...'ABCDEFGHIJKLMNOPQRSTUVWXYZ ']
const thirds = <T>(items: T[]) => {
  const size = items.length / 3
  return [0, 1, 2].map((i) => items.slice(i * size, (i + 1) * size))
}

export const textOf = (draft: Letter[]) => draft.map(({ char }) => char).join('')
export const clock = (seconds: number) =>
  `${Math.floor(seconds / 60)}:${String(Math.floor(seconds % 60)).padStart(2, '0')}`

function candidatesOf({ draft }: Session) {
  const open = textOf(draft).split(' ').at(-1)!.toLowerCase()
  return { open, found: words.filter((word) => word.startsWith(open) && word !== open) }
}
export function completionOf(session: Session) {
  if (session.path.length) return ''
  const { open, found } = candidatesOf(session)
  return open && found[0] ? found[0].slice(open.length).toUpperCase() : ''
}
function withWord({ draft, turn }: Session, rest: string): Next {
  const added = [...rest, ' '].map((char, i) => ({ id: `${turn}-word-${i}`, char }))
  return { draft: [...draft, ...added], turn: turn + 1 }
}
export const lettersOf = (text: string, turn: number) =>
  [...text.toUpperCase()].map((char, i) => ({ id: `${turn}-text-${i}`, char }))

const fallible: Fallible[] = [
  'waiting', 'tidying', 'searching', 'speaking', 'pdfOpening', 'playerOpening',
]

export const blocksOf = ({ kind }: Session): Block[] => answers[kind]
export const isGrowing = (session: Session) =>
  !session.isCut && session.ready < blocksOf(session).length
// Screens needed to read one page at each zoom.
export const partsAt = [1, 2, 3]
export const hasEnded = ({ seconds, video }: Session) => seconds >= videos[video].seconds
const ask = (kind: Kind, asked: string): Next => ({
  screen: 'waiting', kind, asked, waited: 0, waitFor: 3, isCut: false, hasAnswer: false,
})
const purposeOf = (kind: Kind): Purpose => (kind === 'pdf' ? 'pdf' : 'chat')

function openDraft(session: Session, area: Session['area'], purpose: Purpose): Next {
  const keyOf = (a: Session['area'], p: Purpose) => (a === 'talk' ? 'talk' : p)
  const drafts = { ...session.drafts, [keyOf(session.area, session.purpose)]: session.draft }
  return { area, purpose, drafts, draft: drafts[keyOf(area, purpose)] ?? [], path: [] }
}
// Brings a sent text back, but never over another unfinished one.
function editOf(session: Session, text: string, purpose = session.purpose): Action | undefined {
  const opened = openDraft(session, session.area, purpose)
  const next: Next = { ...opened, screen: 'type' }
  if (textOf(opened.draft!) === text.toUpperCase()) return act('Ubah', Pencil, next)
  if (opened.draft!.length) return undefined
  const { turn } = session
  return act('Ubah', Pencil, { ...next, draft: lettersOf(text, turn), turn: turn + 1 })
}
// A video opened before goes on where it was left.
const startOf = ({ openedVideo, seconds }: Session, video: number): Next => ({
  video, openedVideo: video,
  seconds: openedVideo === video && seconds < videos[video].seconds ? seconds : 0,
})

// Work that finishes on its own.
export function autoNext(session: Session): { ms: number; next: Next } | undefined {
  const { screen, willFail, step } = session
  if (willFail && (fallible as Screen[]).includes(screen))
    return { ms: 1200, next: { screen: 'failed', failed: screen === 'waiting' && session.kind === 'web' ? 'web' : (screen as Fallible), willFail: false } }
  switch (screen) {
    case 'centering':
      return { ms: targetSeconds * 1000, next: { screen: session.panelFrom, notice: 'Mata terbaca' } }
    case 'calibrating':
      return {
        ms: targetSeconds * 1000,
        next: step < targets.length - 1
          ? { step: step + 1 }
          : { screen: 'calibration', step: 0, notice: 'Kalibrasi selesai (simulasi)' },
      }
    case 'tidying':
      return { ms: 1400, next: { screen: 'suggestions', suggestion: 0 } }
    case 'waiting':
      if (session.waited < session.waitFor)
        return { ms: 1000, next: { waited: session.waited + 1 } }
      return { ms: 0, next: {
        screen: 'read', page: 0, ready: 1, hasAnswer: true,
        // Another unfinished text stays.
        draft: textOf(session.draft) === session.asked.toUpperCase() ? [] : session.draft,
      } }
    case 'read':
    case 'readMenu':
    case 'source':
      return isGrowing(session) ? { ms: 2200, next: { ready: session.ready + 1 } } : undefined
    case 'pdfOpening':
      return { ms: 1600, next: { screen: 'pdf' } }
    case 'playerOpening':
      return { ms: 1500, next: { screen: 'player' } }
    case 'buffering':
      return { ms: 3000, next: { screen: 'player' } }
    case 'pausing':
      return { ms: 450, next: { screen: 'controls' } }
    case 'searching':
      return { ms: 1400, next: { screen: 'videos', video: 0, hasResults: true } }
    case 'speaking':
      return { ms: Math.max(1500, session.draft.length * 90), next: { screen: 'spoken' } }
    case 'player': {
      if (hasEnded(session)) return { ms: 0, next: { screen: 'controls' } }
      return { ms: 1000, next: { seconds: session.seconds + 1 } }
    }
  }
}

export function optionsFor(session: Session): Options {
  const options = screenOptions(session)
  // A screen without its own menu goes straight to the panel.
  if (options.up?.long || withoutPanel.includes(session.screen)) return options
  const panel = act('Panel', PanelTop, { screen: 'panel', panelFrom: session.screen })
  return { ...options, up: { ...options.up, long: panel } }
}

const act = (label: string, icon: LucideIcon | undefined, next: Next, detail?: string): Action => ({
  label, icon, next, detail,
})
const back = (screen: Screen, label = 'Kembali') => act(label, Undo2, { screen })

function screenOptions(session: Session): Options {
  const { screen, area, purpose, draft, turn, page, pdf, pdfPage, zoom, video } = session
  const isEmpty = draft.length === 0
  const clip = videos[video]
  const toDraft: Screen = isEmpty ? 'type' : 'review'
  const toResults =
    session.isFromAnswer && session.hasAnswer
      ? act('Ke jawaban', Undo2, { screen: 'read' })
      : session.hasResults
        ? act('Ke hasil', Undo2, { screen: 'videos' })
        : back(toDraft)
  const seekTo = (label: string, icon: LucideIcon, by: number) =>
    act(label, icon, { seconds: Math.min(clip.seconds, Math.max(0, session.seconds + by)) })

  switch (screen) {
    case 'home':
      return {
        left: { short: act('Percakapan', AudioLines, { screen: 'type', ...openDraft(session, 'talk', 'chat') }) },
        up: { short: act('Vision AI', Sparkles, { screen: 'type', ...openDraft(session, 'vision', 'chat') }) },
        right: { short: act('Kontrol IoT', Plug, { screen: 'iot' }) },
      }
    case 'panel':
      return {
        left: {
          short: act('Istirahat', Coffee, { screen: 'rest' }),
          long: act('Tutup', X, { screen: session.panelFrom }),
        },
        up: {
          short: act('Beranda', House, { screen: 'home' }),
          long: act('Akses cepat', Zap, { screen: 'quick', quickFrom: 'panel' }),
        },
        right: {
          short: act('Setting', Settings, { screen: 'settings' }),
          long: act('Pusatkan ulang', Crosshair, { screen: 'centering' }),
        },
      }
    case 'settings':
      return {
        left: {
          short: act('Sensitivitas', ScanEye, { screen: 'sensitivity' }),
          long: back('panel'),
        },
        up: {
          short: act(session.needsCenter ? 'Tanpa kembali ke tengah' : 'Wajib kembali ke tengah', Crosshair, {
            needsCenter: !session.needsCenter,
          }),
        },
        right: { short: act('Kalibrasi', Crosshair, { screen: 'calibration' }) },
      }
    case 'sensitivity': {
      const [low, normal, high] = presets.map((name, trial) =>
        act(name, trial === session.preset ? Check : undefined, { screen: 'trial', trial }),
      )
      return {
        left: { short: low, long: back('settings') }, up: { short: normal }, right: { short: high },
      }
    }
    case 'trial': {
      const key = { short: act('Coba', undefined, { screen: 'trialConfirm' }) }
      return { left: key, up: key, right: key }
    }
    case 'trialConfirm':
      return {
        left: { short: act('Pakai', Check, { screen: 'settings', preset: session.trial }) },
        up: { short: act('Batal', X, { screen: 'sensitivity' }) },
        right: { short: act('Coba lagi', RotateCcw, { screen: 'trial' }) },
      }
    case 'calibration': {
      return {
        left: { short: act('Pusatkan ulang', Crosshair, { screen: 'centering' }), long: back('settings') },
        right: { short: act('Kalibrasi lengkap', ScanEye, { screen: 'calibrating', step: 0 }) },
      }
    }
    // Both end on their own, because nothing can be chosen while the eyes are being measured.
    case 'centering':
    case 'calibrating':
      return {}
    case 'rest':
      return { up: { long: act('Selesai istirahat', Coffee, { screen: 'restMenu' }) } }
    case 'restMenu':
      return {
        left: { short: act('Lanjut', Play, { screen: session.panelFrom }) },
        up: { short: act('Tetap istirahat', Coffee, { screen: 'rest' }) },
      }

    case 'type':
      return typing(session)
    case 'menu': {
      const exit =
        purpose === 'pdf'
          ? act('Ke PDF', FileText, { screen: 'pdf' })
          : act('Akses cepat', Zap, { screen: 'quick', quickFrom: 'type' })
      return {
        left: {
          short: act('Saran lain', Lightbulb, { screen: 'words', wordPage: 0 }),
          long: back('type'),
        },
        up: isEmpty ? {} : { short: act('Tinjau', ScanEye, { screen: 'review' }) },
        right: {
          short: act('Angka', Hash, { screen: 'digits', digitSet: '' }),
          long: area === 'talk' ? undefined : exit,
        },
      }
    }
    case 'words': {
      const { open, found } = candidatesOf(session)
      const first = session.wordPage * 3
      const [left, up, right] = [0, 1, 2].map((i) => {
        const word = found[first + i]
        if (!word) return undefined
        return act(word, undefined, {
          ...withWord(session, word.slice(open.length).toUpperCase()), screen: 'type',
        })
      })
      const more = found.length > first + 3
      return {
        left: { short: left, long: back('menu') },
        up: { short: up },
        right: {
          short: right,
          long: more
            ? act('Kata berikutnya', ArrowRight, { wordPage: session.wordPage + 1 })
            : undefined,
        },
      }
    }
    case 'digits':
      return digits(session)
    // Picks up where each thing was left. Without a history it leads to where one starts.
    case 'quick': {
      const { openedPdf, openedVideo } = session
      const chat = openDraft(session, 'vision', 'chat')
      return {
        left: {
          short:
            openedVideo === null
              ? act('Cari video', Video, { ...chat, screen: 'type' })
              : act('Video terakhir', Video, {
                  ...chat, screen: 'controls', video: openedVideo,
                }, clock(session.seconds)),
          long: back(session.quickFrom),
        },
        up: session.hasAnswer
          ? {
              short: act('Jawaban terakhir', MessageCircle, {
                ...openDraft(session, 'vision', purposeOf(session.kind)), screen: 'read',
              }, `Bagian ${page + 1}`),
            }
          : {},
        right: {
          short:
            openedPdf === null
              ? act('Daftar PDF', FileText, { screen: 'shelf' })
              : act('PDF terakhir', FileText, {
                  screen: 'pdf', pdf: openedPdf,
                }, `Halaman ${pdfPage + 1}`),
        },
      }
    }

    case 'review': {
      const edit = { short: act('Ubah', Pencil, { screen: 'type' }), long: back('type') }
      if (area === 'talk')
        return { left: edit, right: { short: act('Bacakan', AudioLines, { screen: 'speaking' }) } }
      const isChat = purpose === 'chat'
      return {
        left: edit,
        up: {
          short: isChat
            ? act('Cari video', Video, { screen: 'searching', asked: textOf(draft) })
            : undefined,
          long: act('Menu', Menu, { screen: 'reviewMenu' }),
        },
        right: { short: act(isChat ? 'Tanya AI' : 'Tanya PDF', Send, ask(purpose, textOf(draft))) },
      }
    }
    case 'reviewMenu':
      return {
        left: {
          short: act('Cari di web', Globe, {
            screen: 'searchReview', searchFrom: 'review', proposal: textOf(draft),
          }),
          long: back('review'),
        },
        right: { short: act('Rapikan', WandSparkles, { screen: 'tidying' }) },
      }
    case 'searchReview':
      return {
        left: { short: editOf(session, session.proposal), long: back(session.searchFrom, 'Batal') },
        right: { short: act('Cari', Globe, ask('web', session.proposal)) },
      }
    case 'tidying':
      return { left: { long: back('review', 'Batal') } }
    case 'suggestions':
      return {
        left: { short: act('Draf asli', Undo2, { screen: 'review' }), long: back('review') },
        up: {
          short: act('Usulan lain', RotateCcw, {
            suggestion: (session.suggestion + 1) % tidied.length,
          }),
        },
        right: {
          short: act('Pakai', Check, {
            screen: 'review', draft: lettersOf(tidied[session.suggestion], turn), turn: turn + 1,
          }),
        },
      }

    case 'speaking':
      return { left: { long: act('Hentikan', CircleStop, { screen: 'review' }) } }
    case 'spoken':
      return {
        left: { short: act('Ubah', Pencil, { screen: 'type' }) },
        up: { short: act('Kalimat baru', MessageCircle, { screen: 'type', draft: [] }) },
        right: { short: act('Ulangi', AudioLines, { screen: 'speaking' }) },
      }

    case 'waiting':
      return { up: { long: act('Menu', Menu, { screen: 'waitingMenu' }) } }
    case 'waitingMenu':
      return {
        left: { short: editOf(session, session.asked), long: back('waiting') },
        right: { short: act('Hentikan', CircleStop, { screen: toDraft }) },
      }
    case 'confirm':
      return {
        left: {
          short: editOf(session, session.proposal, purposeOf(session.kind)),
          long: back('read', 'Batal'),
        },
        right: {
          short: act('Kirim', Send, {
            ...openDraft(session, 'vision', purposeOf(session.kind)),
            ...ask(purposeOf(session.kind), session.proposal),
          }),
        },
      }
    case 'failed':
      return afterFailure(session, toResults)
    case 'read': {
      const block = blocksOf(session)[page]
      return withBlock(session, block, {
        left: {
          long: page
            ? act('Sebelumnya', ArrowLeft, { page: page - 1 })
            : act('Kembali', Undo2, {
                ...openDraft(session, 'vision', purposeOf(session.kind)), screen: 'type',
              }),
        },
        up: { long: act('Menu', Menu, { screen: 'readMenu' }) },
        right:
          page < session.ready - 1
            ? { long: act('Berikutnya', ArrowRight, { page: page + 1 }) }
            : {},
      })
    }
    case 'readMenu': {
      const again = act('Tanya lagi', MessageCircleQuestion, {
        ...openDraft(session, 'vision', purposeOf(session.kind)), screen: 'type',
      })
      const { source } = blocksOf(session)[page]
      const retry = act('Coba lagi', RotateCcw, ask(session.kind, session.asked))
      if (session.kind === 'pdf')
        return {
          left: {
            short: session.isCut ? retry : act('Buka hlm. 2', Link, openQuote(session, 2)),
            long: back('read'),
          },
          up: { short: act('Ke PDF', FileText, { screen: 'pdf' }) },
          right: { short: again },
        }
      return {
        left: {
          short: session.isCut ? retry : act('Cari di web', Globe, {
                screen: 'searchReview', searchFrom: 'read', proposal: session.asked,
              }),
          long: back('read'),
        },
        up:
          typeof source === 'object' ? { short: act('Lihat sumber', Link, { screen: 'source' }) } : {},
        right: { short: again },
      }
    }
    case 'source':
      return { left: { long: back('read') } }

    case 'shelf':
      return {
        left: {
          short: pdf > 0 ? act('Sebelumnya', ArrowLeft, { pdf: pdf - 1 }) : undefined,
          long: back('quick'),
        },
        up: {
          short: act('Buka', FileText, {
            screen: 'pdfOpening', openedPdf: pdf, isCited: false,
            ...(session.openedPdf !== pdf && { pdfPage: 0, part: 0, zoom: 2, pdfReturn: null }),
          }),
        },
        right: {
          short: pdf < pdfs.length - 1 ? act('Berikutnya', ArrowRight, { pdf: pdf + 1 }) : undefined,
        },
      }
    case 'pdfOpening':
      return { left: { long: back('shelf', 'Batal') } }
    case 'pdf': {
      const { part } = session
      const isLastPart = part === partsAt[zoom] - 1
      const previous = part
        ? act('Sebelumnya', ArrowLeft, { part: part - 1 })
        : pdfPage
          ? act('Sebelumnya', ArrowLeft, { pdfPage: pdfPage - 1, part: partsAt[zoom] - 1 })
          : back('shelf', 'Ke daftar')
      let next: Action | undefined
      if (!isLastPart) next = act('Berikutnya', ArrowRight, { part: part + 1 })
      else if (pdfPage < pdfPages.length - 1)
        next = act('Halaman berikutnya', ArrowRight, { pdfPage: pdfPage + 1, part: 0 })
      return {
        left: { long: previous },
        up: { long: act('Menu', Menu, { screen: 'pdfMenu' }) },
        right: { long: next },
      }
    }
    case 'pdfMenu':
      return {
        left: {
          short: act('Tanya PDF', MessageCircleQuestion, {
            ...openDraft(session, 'vision', 'pdf'), screen: 'type',
          }),
          long: back('pdf'),
        },
        up: { short: act('Tampilan', ZoomIn, { screen: 'pdfZoom' }) },
        right: {
          short: session.hasAnswer
            ? act('Jawaban', MessageCircle, { screen: 'read' })
            : undefined,
          long: session.pdfReturn
            ? act('Posisi semula', Undo2, {
                ...session.pdfReturn, screen: 'pdf', isCited: false, pdfReturn: null,
              })
            : undefined,
        },
      }
    case 'pdfZoom':
      return {
        left: {
          short: zoom > 0 ? act('Perkecil', ZoomOut, { zoom: zoom - 1, part: 0 }) : undefined,
          long: back('pdf', 'Ke bacaan'),
        },
        right: { short: zoom < 2 ? act('Perbesar', ZoomIn, { zoom: zoom + 1, part: 0 }) : undefined },
      }

    case 'searching':
      return { left: { long: back('review', 'Batal') } }
    case 'videos':
      return {
        left: {
          short: video > 0 ? act('Sebelumnya', ArrowLeft, { video: video - 1 }) : undefined,
          long: back(toDraft),
        },
        up: {
          short: act('Putar', Play, {
            screen: 'playerOpening', ...startOf(session, video), isFromAnswer: false,
          }),
          long: act('Menu', Menu, { screen: 'videoMenu' }),
        },
        right: {
          short:
            video < videos.length - 1
              ? act('Berikutnya', ArrowRight, { video: video + 1 })
              : undefined,
        },
      }
    case 'videoMenu':
      return {
        left: { short: act('Ubah kueri', Pencil, { screen: 'type' }), long: back('videos') },
        right: {
          short: act('Tanya AI', MessageCircle, { screen: toDraft }),
        },
      }
    case 'playerOpening':
      return { left: { long: toResults } }
    case 'pausing':
      return {}
    case 'buffering':
    case 'player':
      return { up: { long: act('Jeda', Pause, { screen: 'pausing' }) } }
    case 'controls':
      return {
        left: { short: act('Geser waktu', Timer, { screen: 'seek' }), long: toResults },
        up: {
          short: hasEnded(session)
            ? act('Putar lagi', RotateCcw, { screen: 'player', seconds: 0 })
            : act('Lanjutkan', Play, { screen: 'player' }),
        },
        right: { short: seekTo('Ulang 10 dtk', RotateCcw, -10) },
      }
    case 'seek':
      return {
        left: { short: seekTo('Mundur 10 dtk', Rewind, -10), long: back('controls', 'Ke kontrol') },
        up: { long: act('Lompat', Timer, { screen: 'jump', jumps: [] }) },
        right: {
          short: seekTo('Maju 10 dtk', FastForward, 10),
          long: act('Lanjutkan', Play, { screen: 'player' }),
        },
      }
    case 'jump': {
      const [from, to] = jumpRange(session)
      const part = (to - from) / 3
      const [left, up, right] = ['Awal', 'Tengah', 'Akhir'].map((name, i) => {
        const range: [number, number] = [from + i * part, from + (i + 1) * part]
        return act(
          name,
          undefined,
          // Under 40 seconds the ten second steps are quicker.
          { jumps: [...session.jumps, range], seconds: range[0], screen: part < 40 ? 'seek' : 'jump' },
          `${clock(range[0])}–${clock(range[1])}`,
        )
      })
      return {
        left: {
          short: left,
          long: session.jumps.length
            ? act('Mundur', Undo2, { jumps: session.jumps.slice(0, -1) })
            : back('seek'),
        },
        up: { short: up, long: act('Selesai', Check, { screen: 'seek' }) },
        right: { short: right },
      }
    }

    case 'iot':
      return {
        left: { short: choose(session, 0), long: act('Beranda', House, { screen: 'home' }) },
        up: { short: choose(session, 1) },
        right: { short: act('Saklar 3–4', Plug, { screen: 'iotMore' }) },
      }
    case 'iotMore':
      return {
        left: { short: choose(session, 2), long: back('iot') },
        right: { short: choose(session, 3) },
      }
    case 'iotConfirm': {
      const { chosenSwitch, switches } = session
      const isOn = switches[chosenSwitch]
      const from = chosenSwitch < 2 ? 'iot' : 'iotMore'
      return {
        left: { short: act('Batal', X, { screen: from }), long: back(from) },
        right: {
          short: act(isOn ? 'Matikan' : 'Nyalakan', Power, {
            screen: from,
            switches: switches.map((value, i) => (i === chosenSwitch ? !value : value)),
            notice: `Saklar ${chosenSwitch + 1} ${isOn ? 'mati' : 'menyala'} (simulasi)`,
          }),
        },
      }
    }
  }
}

function afterFailure(session: Session, toResults: Action): Options {
  const { failed, kind, asked, draft } = session
  const isSent = ['waiting', 'web', 'searching', 'noVideos'].includes(failed)
  const again = (next: Next) => ({ short: act('Coba lagi', RotateCcw, next) })
  const edit = {
    short: editOf(session, isSent ? asked : textOf(draft)),
    long: back(draft.length ? 'review' : 'type'),
  }
  switch (failed) {
    case 'waiting':
    case 'web':
      return { left: edit, right: again(ask(kind, asked)) }
    case 'noSuggestion':
      return {
        left: { short: act('Draf asli', Undo2, { screen: 'review' }), long: back('review') },
        right: again({ screen: 'tidying' }),
      }
    case 'pdfOpening':
      return {
        left: { short: act('Ke daftar', Undo2, { screen: 'shelf' }), long: back('shelf') },
        right: again({ screen: 'pdfOpening' }),
      }
    case 'playerOpening':
      return {
        left: { short: act('Ubah kueri', Pencil, { screen: 'type' }), long: toResults },
        right: again({ screen: 'playerOpening' }),
      }
    case 'playBlocked':
      return {
        left: {
          short: act('Tanpa suara', VolumeX, { screen: 'player', notice: 'Diputar tanpa suara' }),
          long: toResults,
        },
        right: again({ screen: 'playerOpening' }),
      }
    case 'noVideos':
      return { left: edit, right: again({ screen: 'searching' }) }
    default:
      return { left: edit, right: again({ screen: failed }) }
  }
}

function openQuote({ pdf, pdfPage, part, zoom }: Session, page: number): Next {
  return {
    screen: 'pdf', pdf: 0, openedPdf: 0, pdfPage: page - 1, part: 0, isCited: true,
    pdfReturn: { pdf, pdfPage, part, zoom },
  }
}

// Some parts of an answer can be acted on with a short glance. The others are only read.
function withBlock(session: Session, block: Block, reading: Options): Options {
  switch (block.type) {
    case 'video':
      return {
        ...reading,
        up: {
          ...reading.up,
          short: act('Putar', Play, {
            screen: 'playerOpening', ...startOf(session, block.video), isFromAnswer: true,
          }),
        },
      }
    case 'document':
      return {
        ...reading,
        up: { ...reading.up, short: act('Buka halaman', FileText, openQuote(session, block.page)) },
      }
    case 'choices':
    case 'clarify': {
      const [first, second, third] = block.options.map(({ label, ask }) =>
        act(label, undefined, { screen: 'confirm', proposal: ask }),
      )
      const [up, right] = block.type === 'clarify' ? [undefined, second] : [second, third]
      return {
        left: { ...reading.left, short: first },
        up: { ...reading.up, short: up },
        right: { ...reading.right, short: right },
      }
    }
    default:
      return reading
  }
}

export const jumpRange = ({ jumps, video }: Session): [number, number] =>
  jumps.at(-1) ?? [0, videos[video].seconds]

const choose = (_: Session, chosenSwitch: number) =>
  act(`Saklar ${chosenSwitch + 1}`, Plug, { screen: 'iotConfirm', chosenSwitch })

function typing(session: Session): Options {
  const { path, draft, turn } = session
  const open = path.reduce((letters, index) => thirds(letters)[index], alphabet)
  const [left, up, right] = thirds(open).map((letters, index): Glance => {
    const tiles = letters.map((char) => ({ id: `${turn}-${char}`, char }))
    const first = nameOf(letters[0])
    return {
      letters: tiles.length === 9 ? thirds(tiles) : [tiles],
      label: tiles.length === 1 ? first : `${first} sampai ${nameOf(letters.at(-1)!)}`,
      next:
        path.length === 2
          ? { draft: [...draft, tiles[0]], path: [], turn: turn + 1 }
          : { path: [...path, index] },
    }
  })
  const erase = path.length
    ? act('Mundur', Undo2, { path: path.slice(0, -1) })
    : draft.length
      ? act('Hapus', Delete, { draft: draft.slice(0, -1) })
      : act('Beranda', House, { screen: 'home' })
  const completion = completionOf(session)
  return {
    left: { short: left, long: erase },
    up: { short: up, long: act('Menu', Menu, { screen: 'menu', path: [] }) },
    right: {
      short: right,
      long: completion ? act('Pakai saran', Check, withWord(session, completion)) : undefined,
    },
  }
}

function digits(session: Session): Options {
  const { digitSet, draft, turn } = session
  const sets =
    digitSet === '' ? ['0123', '456', '789'] : digitSet === '0123' ? ['01', '2', '3'] : [...digitSet]
  const [left, up, right] = sets.map((set): Glance => {
    const tiles = [...set].map((char) => ({ id: `${turn}-${char}`, char }))
    return {
      letters: [tiles],
      label: set.length > 1 ? `${set[0]} sampai ${set.at(-1)}` : set,
      next:
        set.length > 1
          ? { digitSet: set }
          : { draft: [...draft, tiles[0]], digitSet: '', turn: turn + 1 },
    }
  })
  const erase = digitSet
    ? act('Mundur', Undo2, { digitSet: digitSet === '01' ? '0123' : '' })
    : draft.length
      ? act('Hapus', Delete, { draft: draft.slice(0, -1) })
      : back('menu')
  return {
    left: { short: left, long: erase },
    up: { short: up, long: act('Selesai', Check, { screen: 'type', digitSet: '' }) },
    right: { short: right },
  }
}

const nameOf = (char: string) => (char === ' ' ? 'spasi' : char)
