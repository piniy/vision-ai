import { maxSharedVideos } from '../chat/chat-request.ts'
import { blockText, pagesOf, type Block, type Page, type WebSource } from '../chat/blocks.ts'
import {
  currentDocument,
  emptyShelf,
  hasPage,
  reduceShelf,
  showDocument,
  type Shelf,
  type ShelfAction,
} from '../documents/shelf.ts'
import type { Preset } from '../gaze/gaze-settings.ts'
import type { Direction } from '../interaction/select-gesture.ts'
import {
  emptyVideos,
  reduceVideos,
  type VideoAction,
  type Videos,
  type VideoScreen,
} from '../videos/videos.ts'
import { letterAt } from '../keyboard/letter-groups.ts'

export type Screen =
  | 'type'
  | 'menu'
  | 'words'
  | 'digits'
  | 'panel'
  | 'settings'
  | 'sensitivity'
  | 'trial'
  | 'trialConfirm'
  | 'calibration'
  | 'review'
  | 'reviewMenu'
  | 'tidying'
  | 'suggestions'
  | 'noSuggestion'
  | 'confirm'
  | 'waiting'
  | 'waitingMenu'
  | 'reading'
  | 'readingMenu'
  | 'failed'
  | 'rest'
  | 'restMenu'
  | 'shelf'
  | 'document'
  | 'documentMenu'
  | 'documentZoom'
  | 'documentFailed'
  | 'searchReview'
  | 'source'
  | 'quick'
  | 'speaking'
  | 'spoken'
  | 'speechFailed'
  | VideoScreen
export type Turn = { question: string; answer: string }
// Only the reply belonging to `id` may change the session. Late replies are ignored.
export type Reply = {
  id: number
  question: string
  blocks: Block[]
  status: 'streaming' | 'done' | 'stopped' | 'failed'
  // True when the user approved this question as a web search.
  isWeb: boolean
}
// A query waiting for approval, and the screen that Batal returns to.
export type Search = { query: string; from: 'review' | 'readingMenu' }
// Sentences the AI made from the draft. The draft changes only when one is accepted.
export type Tidy = { id: number; sentences: string[]; index: number; hasFailed: boolean }
// One draft with its answers. The chat, each document and Percakapan have their own.
type Conversation = {
  // The document that the questions are about, or null for the chat.
  documentId: string | null
  // True when the draft is said aloud to someone nearby, never sent to the AI.
  isSpeech: boolean
  words: string[]
  // The word being typed, and the glances made toward its next character.
  open: string
  path: Direction[]
  turns: Turn[]
  reply: Reply | null
  page: number
  // A question suggested by the answer. It never touches the draft unless it is edited.
  proposal: string
}
export type Session = Conversation & {
  screen: Screen
  area: Area
  // Counts spoken sentences, so a late result from a stopped one is ignored.
  speech: number
  // The screen that the panel covers.
  panelFrom: Screen
  // Where Kembali leads from quick access.
  isQuickFromPanel: boolean
  // The conversation that asked last: a document's, or null for the chat.
  lastAsked: string | null
  // The sensitivity being tried, not saved yet.
  trial: Preset | null
  // The conversations that are not on screen.
  parked: Conversation[]
  shelf: Shelf
  videos: Videos
  // Which three of the other words are on screen.
  wordPage: number
  // The range of digits being narrowed down, empty at the start.
  digitSet: string
  // Typed words, newest first, so they are offered the next time.
  learned: string[]
  tidy: Tidy | null
  // The draft before an accepted sentence, kept until the words change again.
  untidied: string[] | null
  search: Search | null
  // True while the open document came from an answer, so the way back leads there.
  isCited: boolean
  resumeScreen: Screen
}
// The three parts of the web app, chosen on the first screen.
export type Area = 'home' | 'talk' | 'vision' | 'iot'

export type Action =
  // Leaving or entering a part always lands on the typing screen, never inside a menu.
  | { type: 'go'; area: Area }
  | { type: 'speak' }
  | { type: 'spoken'; id: number }
  | { type: 'speechFailed'; id: number }
  | { type: 'newSentence' }
  | { type: 'openPanel' }
  | { type: 'closePanel' }
  | { type: 'openQuick' }
  | { type: 'resumeAnswer' }
  | { type: 'tryPreset'; preset: Preset }
  | { type: 'endTrial' }
  | ShelfAction
  | VideoAction
  | { type: 'editVideoQuery' }
  | { type: 'openChat' }
  | { type: 'askDocument' }
  | { type: 'showDocumentAnswer' }
  | { type: 'leaveDocument' }
  | { type: 'show'; screen: Screen }
  | { type: 'key'; group: Direction }
  | { type: 'back' }
  | { type: 'moreWords' }
  | { type: 'digit'; choice: string }
  | { type: 'pickWord'; word: string }
  | { type: 'tidy' }
  | { type: 'nextSentence' }
  | { type: 'acceptSentence' }
  | { type: 'restoreDraft' }
  | { type: 'tidied'; id: number; sentences: string[] }
  | { type: 'tidyFailed'; id: number }
  | { type: 'send' }
  | { type: 'propose'; question: string }
  | { type: 'sendProposal' }
  | { type: 'editProposal' }
  | ({ type: 'prepareSearch' } & Search)
  | { type: 'search' }
  | { type: 'editSearch' }
  | { type: 'retry' }
  | { type: 'stop' }
  | { type: 'edit' }
  | { type: 'askAgain' }
  | { type: 'turnPage'; by: 1 | -1 }
  | { type: 'rest' }
  | { type: 'resume' }
  | { type: 'received'; id: number; block: Block }
  | { type: 'finished'; id: number }
  | { type: 'broken'; id: number }

const emptyConversation: Conversation = {
  documentId: null,
  isSpeech: false,
  words: [],
  open: '',
  path: [],
  turns: [],
  reply: null,
  page: 0,
  proposal: '',
}

export const initialSession: Session = {
  ...emptyConversation,
  screen: 'type',
  area: 'home',
  speech: 0,
  panelFrom: 'type',
  isQuickFromPanel: false,
  lastAsked: null,
  trial: null,
  parked: [],
  shelf: emptyShelf,
  videos: emptyVideos,
  wordPage: 0,
  digitSet: '',
  learned: [],
  tidy: null,
  untidied: null,
  search: null,
  isCited: false,
  resumeScreen: 'type',
}

export function draftText(session: Session) {
  return [...session.words, session.open].filter(Boolean).join(' ')
}

// Each block starts on its own page, so later blocks never move what is being read.
export function replyPages({ reply }: Pick<Session, 'reply'>): Page[] {
  return reply ? reply.blocks.flatMap(pagesOf) : []
}

// The videos an answer may point at. They come from a search that the user approved.
export function sharedVideos({ documentId, videos }: Session) {
  return documentId ? [] : videos.results.slice(0, maxSharedVideos)
}

// The website behind the part on screen, when its quote was found there.
export function webSourceOf(session: Session): WebSource | undefined {
  const source = replyPages(session)[session.page]?.block.source
  return typeof source === 'object' ? source : undefined
}

// The answers about the open document, whether or not that conversation is on screen.
export function documentReply(session: Session) {
  const id = currentDocument(session.shelf)?.id
  if (!id) return null
  if (session.documentId === id) return session.reply
  return session.parked.find(({ documentId }) => documentId === id)?.reply ?? null
}

// The answer that quick access opens again, wherever it was asked.
export function lastAnswer(session: Session): Pick<Conversation, 'reply' | 'page'> | undefined {
  const { documentId, isSpeech, parked, lastAsked } = session
  const isWanted = (one: Conversation) => one.documentId === lastAsked && !one.isSpeech
  const found = documentId === lastAsked && !isSpeech ? session : parked.find(isWanted)
  return found?.reply ? found : undefined
}

export function answerScreen(session: Session): Screen {
  if (replyPages(session).length > 0) return 'reading'
  return session.reply?.status === 'streaming' ? 'waiting' : 'failed'
}

// Screens drawn over another one, which keeps working underneath.
export const overlayScreens: readonly Screen[] = [
  'panel',
  'quick',
  'settings',
  'sensitivity',
  'trial',
  'trialConfirm',
  'calibration',
]

export function shownScreen({ screen, panelFrom }: Session): Screen {
  return overlayScreens.includes(screen) ? panelFrom : screen
}

// What arrives on its own, so it must reach the covered screen and never close the panel.
const arrivals: readonly Action['type'][] = [
  'received',
  'finished',
  'broken',
  'tidied',
  'tidyFailed',
  'videosFound',
  'videosFailed',
  'playerChanged',
  'playerBlocked',
  'playerFailed',
  'pauseTimedOut',
  'spoken',
  'speechFailed',
]

export function reduce(session: Session, action: Action): Session {
  if (overlayScreens.includes(session.screen) && arrivals.includes(action.type)) {
    const behind = reduce({ ...session, screen: session.panelFrom }, action)
    return { ...behind, screen: session.screen, panelFrom: behind.screen }
  }
  switch (action.type) {
    case 'go':
      return enter(session, action.area)
    case 'speak':
      if (!draftText(session)) return session
      return { ...session, screen: 'speaking', speech: session.speech + 1 }
    case 'spoken':
    case 'speechFailed':
      if (session.screen !== 'speaking' || session.speech !== action.id) return session
      return { ...session, screen: action.type }
    case 'newSentence':
      return replaceDraft(session, '')
    case 'openPanel':
      return { ...session, screen: 'panel', panelFrom: session.screen }
    case 'closePanel':
      return { ...session, screen: session.panelFrom }
    case 'openQuick':
      return session.screen === 'panel'
        ? { ...session, screen: 'quick', isQuickFromPanel: true }
        : { ...session, screen: 'quick', isQuickFromPanel: false, panelFrom: 'type' }
    case 'resumeAnswer': {
      const { lastAsked } = session
      const next = talkAbout(session, lastAsked)
      // The menu of a document answer works on the document that is open.
      const shelf = showDocument(session.shelf, lastAsked)
      return { ...next, area: 'vision', shelf, screen: answerScreen(next) }
    }
    case 'resumeVideo': {
      const next = { ...talkAbout(session, null), area: 'vision' as const }
      return { ...next, ...reduceVideos(next.videos, next.screen, action) }
    }
    case 'editVideoQuery':
      return draftText(session)
        ? { ...session, screen: 'type' }
        : replaceDraft(session, session.videos.query)
    case 'tryPreset':
      return { ...session, screen: 'trial', trial: action.preset }
    case 'endTrial':
      return { ...session, screen: 'trialConfirm' }
    case 'show':
      return {
        // A draft under review has no unfinished word left.
        ...(action.screen === 'review' ? commitWord(session) : session),
        screen: action.screen,
        isCited: session.isCited && action.screen !== 'shelf',
        // Overlays leave the typing place alone.
        path: action.screen === 'type' || overlayScreens.includes(action.screen) ? session.path : [],
        wordPage: 0,
        digitSet: '',
      }
    case 'key':
      return typeKey(session, action.group)
    case 'back':
      return back(session)
    case 'digit': {
      const { choice } = action
      if (choice.length > 1 || !choice) return { ...session, digitSet: choice }
      return { ...session, digitSet: '', open: session.open + choice, untidied: null }
    }
    case 'moreWords':
      return { ...session, wordPage: session.wordPage + 1 }
    case 'pickWord':
      return {
        ...session,
        screen: 'type',
        words: [...session.words, action.word],
        open: '',
        path: [],
        untidied: null,
      }
    case 'tidy':
    case 'nextSentence':
    case 'acceptSentence':
    case 'restoreDraft':
    case 'tidied':
    case 'tidyFailed':
      return reduceTidy(session, action)
    case 'send':
      return ask({ ...session, words: [], open: '', path: [], untidied: null }, draftText(session))
    case 'propose':
      return { ...session, screen: 'confirm', proposal: action.question }
    case 'sendProposal':
      return ask(session, session.proposal)
    case 'editProposal':
      return replaceDraft(session, session.proposal)
    case 'prepareSearch': {
      const { query, from } = action
      return { ...session, screen: 'searchReview', search: { query, from } }
    }
    case 'search': {
      if (!session.search) return session
      const { query, from } = session.search
      const isDraft = from === 'review'
      return ask(
        isDraft ? { ...session, words: [], open: '', path: [], untidied: null } : session,
        query,
        true,
      )
    }
    case 'editSearch':
      if (!session.search) return session
      return session.search.from === 'review'
        ? { ...session, screen: 'type' }
        : replaceDraft(session, session.search.query)
    case 'retry':
      return session.reply ? ask(session, session.reply.question, session.reply.isWeb) : session
    case 'stop':
      return stop(session)
    case 'edit': {
      if (!session.reply) return session
      return { ...replaceDraft(session, session.reply.question), reply: null }
    }
    case 'askAgain':
      return { ...session, screen: 'type' }
    case 'turnPage': {
      const last = replyPages(session).length - 1
      const page = Math.min(last, Math.max(0, session.page + action.by))
      return { ...session, screen: 'reading', page }
    }
    case 'rest':
      return { ...session, screen: 'rest', resumeScreen: 'type' }
    case 'resume':
      return { ...session, screen: session.resumeScreen }
    case 'loadLibrary':
    case 'browse':
    case 'measure':
    case 'turnPart':
    case 'zoom':
      return { ...session, shelf: reduceShelf(session.shelf, action) }
    case 'openDocument':
    case 'resumeDocument': {
      const shelf = reduceShelf(session.shelf, action)
      return { ...talkAbout(session, null), area: 'vision', screen: 'document', shelf }
    }
    case 'openPage':
    case 'returnToPlace':
      return { ...session, screen: 'document', shelf: reduceShelf(session.shelf, action) }
    case 'openCited': {
      if (!hasPage(session.shelf, action.id, action.number)) return session
      const shelf = reduceShelf(session.shelf, action)
      return { ...session, screen: 'document', shelf, isCited: true }
    }
    case 'askDocument':
      return { ...talkAbout(session, currentDocument(session.shelf)?.id ?? null), screen: 'type' }
    case 'showDocumentAnswer':
      return showReply(talkAbout(session, currentDocument(session.shelf)?.id ?? null))
    case 'leaveDocument':
      return { ...talkAbout(session, null), area: 'vision', screen: 'shelf', isCited: false }
    case 'openChat':
      return { ...talkAbout(session, null), area: 'vision', screen: 'type' }
    case 'received':
    case 'finished':
    case 'broken':
      return receive(session, action)
    default:
      return { ...session, ...reduceVideos(session.videos, session.screen, action) }
  }
}

function reduceTidy(
  session: Session,
  action: Extract<
    Action,
    { type: 'tidy' | 'nextSentence' | 'acceptSentence' | 'restoreDraft' | 'tidied' | 'tidyFailed' }
  >,
): Session {
  const { tidy } = session
  switch (action.type) {
    case 'tidy': {
      const id = (tidy?.id ?? 0) + 1
      return {
        ...session,
        screen: 'tidying',
        tidy: { id, sentences: [], index: 0, hasFailed: false },
      }
    }
    case 'nextSentence':
      return tidy
        ? { ...session, tidy: { ...tidy, index: (tidy.index + 1) % tidy.sentences.length } }
        : session
    case 'acceptSentence': {
      const sentence = tidy?.sentences.at(tidy.index)
      if (!sentence) return session
      return { ...session, screen: 'review', words: toWords(sentence), untidied: session.words }
    }
    case 'restoreDraft':
      return session.untidied
        ? { ...session, screen: 'review', words: session.untidied, untidied: null }
        : session
    case 'tidied':
    case 'tidyFailed': {
      // Cancelled and replaced requests may still answer.
      if (session.screen !== 'tidying' || tidy?.id !== action.id) return session
      const sentences = action.type === 'tidied' ? action.sentences : []
      return {
        ...session,
        screen: sentences.length > 0 ? 'suggestions' : 'noSuggestion',
        tidy: { ...tidy, sentences, hasFailed: action.type === 'tidyFailed' },
      }
    }
  }
}

function replaceDraft(session: Session, text: string): Session {
  return { ...session, screen: 'type', words: toWords(text), open: '', path: [], untidied: null }
}

// Swaps the draft and answers on screen, so one purpose never overwrites another. An answer
// that is still arriving is stopped first, or coming back would ask the same question again.
function talkAbout(session: Session, documentId: string | null, isSpeech = false): Session {
  const isWanted = (one: Conversation) =>
    one.documentId === documentId && one.isSpeech === isSpeech
  if (isWanted(session)) return session.isCited ? { ...session, isCited: false } : session
  const { words, open, path, turns, page, proposal } = session
  const reply =
    session.reply?.status === 'streaming'
      ? { ...session.reply, status: 'stopped' as const }
      : session.reply
  const next = session.parked.find(isWanted) ?? {
    ...emptyConversation,
    documentId,
    isSpeech,
  }
  const current = {
    documentId: session.documentId,
    isSpeech: session.isSpeech,
    words,
    open,
    path,
    turns,
    reply,
    page,
    proposal,
  }
  return {
    ...session,
    ...next,
    untidied: null,
    isCited: false,
    parked: [...session.parked.filter((one) => !isWanted(one)), current],
  }
}

// Percakapan has its own draft.
function enter(session: Session, area: Area): Session {
  let next = session
  if (area === 'talk') next = talkAbout(session, null, true)
  else if (area === 'vision' && session.isSpeech) next = talkAbout(session, null)
  return { ...next, area, screen: 'type' }
}

function toWords(text: string) {
  return text.split(/\s+/).filter(Boolean)
}

function typeKey(session: Session, key: Direction): Session {
  const path = [...session.path, key]
  if (path.length < 3) return { ...session, path }
  const typed = { ...session, path: [], untidied: null }
  const character = letterAt(path[0], path[1], path[2])
  return character === ' ' ? commitWord(typed) : { ...typed, open: session.open + character }
}

function commitWord(session: Session): Session {
  const { open, words, learned } = session
  if (!open) return session
  return {
    ...session,
    words: [...words, open],
    open: '',
    path: [],
    learned: [open, ...learned.filter((known) => known !== open)],
  }
}

// One step back: a glance, then a letter, then the space before the word.
function back(session: Session): Session {
  const { path, open, words } = session
  if (path.length > 0) return { ...session, path: path.slice(0, -1) }
  const next = { ...session, untidied: null }
  if (open) return { ...next, open: open.slice(0, -1) }
  return { ...next, words: words.slice(0, -1), open: words.at(-1) ?? '' }
}

function ask(session: Session, question: string, isWeb = false): Session {
  if (!question) return session
  const id = (session.reply?.id ?? session.turns.length) + 1
  const reply: Reply = { id, question, blocks: [], status: 'streaming', isWeb }
  const lastAsked = session.documentId
  return { ...session, screen: 'waiting', reply, lastAsked, page: 0, proposal: '', search: null }
}

function stop(session: Session): Session {
  if (session.reply?.status !== 'streaming') return showReply(session)
  return showReply({ ...session, reply: { ...session.reply, status: 'stopped' } })
}

function showReply(session: Session): Session {
  return { ...session, screen: replyPages(session).length > 0 ? 'reading' : 'failed' }
}

function receive(
  session: Session,
  action: Extract<Action, { type: 'received' | 'finished' | 'broken' }>,
): Session {
  const { reply } = session
  if (!reply || reply.id !== action.id || reply.status !== 'streaming') return session
  if (action.type === 'received') {
    const next = { ...session, reply: { ...reply, blocks: [...reply.blocks, action.block] } }
    return session.screen === 'waiting' && replyPages(next).length > 0 ? showReply(next) : next
  }
  const isDone = action.type === 'finished' && replyPages(session).length > 0
  const next: Session = { ...session, reply: { ...reply, status: isDone ? 'done' : 'failed' } }
  if (isDone) {
    const answer = reply.blocks.map(blockText).join('\n\n')
    next.turns = [...session.turns, { question: reply.question, answer }]
  }
  // Leave rest, menus and a new draft alone. Only the waiting screens depend on the reply.
  return session.screen === 'waiting' || session.screen === 'waitingMenu' ? showReply(next) : next
}
