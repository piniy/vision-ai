'use client'

import Link from 'next/link'
import { useCallback, useEffect, useMemo, useReducer, useRef, useState } from 'react'
import { offersGlances } from '../chat/blocks'
import { loadLibrary } from '../documents/load-library'
import { Reader } from '../documents/reader'
import type { PageSize } from '../documents/reading'
import type { GazeState } from '../gaze/gaze-session'
import { createLexicon } from '../keyboard/lexicon'
import { loadWords } from '../keyboard/word-list'
import { startingWords } from '../keyboard/words-id'
import { Player } from '../videos/player'
import { useVideoSearch } from '../videos/use-video-search'
import { playerScreens } from '../videos/videos'
import { CalibrationGuide } from './calibration-guide'
import { EdgeOption } from './edge-option'
import { directions, optionsFor, type Option } from './options'
import { readingText, waitingText } from './answer-status'
import { PageMarks } from './progress-marks'
import { armedLabel, ScreenContent } from './screen-content'
import { initialSession, overlayScreens, reduce, replyPages, shownScreen } from './session'
import { SettingsPanel } from './settings-panel'
import { useAnswer } from './use-answer'
import { useGestures } from './use-gestures'
import { useSpeech } from './use-speech'
import { useTidy } from './use-tidy'
import { useWaitedSeconds } from './use-waited-seconds'

const documentScreens = ['document', 'documentMenu', 'documentZoom']
const trialMs = 10_000
const browseScreens = ['shelf', 'documentFailed', 'videoResults', 'videoMenu']

export function VisionScreen() {
  const [session, dispatch] = useReducer(reduce, initialSession)
  const video = useRef<HTMLVideoElement>(null)
  const [words, setWords] = useState(startingWords)
  const lexicon = useMemo(
    () => createLexicon([...session.learned, ...words]),
    [session.learned, words],
  )
  const candidates = useMemo(() => lexicon.complete(session.open), [lexicon, session.open])
  const { area } = session
  // Percakapan types with the same keyboard as Vision AI.
  const isVision = area === 'vision' || area === 'talk'
  const options = optionsFor(session, candidates)
  const gestures = useGestures(video, `${area} ${session.screen}`, options, choose)
  const isOverlay = overlayScreens.includes(session.screen)
  const behind = shownScreen(session)
  useAnswer(session, dispatch)
  useTidy(session, dispatch)
  useSpeech(session, dispatch)
  useVideoSearch(session.videos, behind === 'videoSearching', dispatch)

  useEffect(() => {
    const controller = new AbortController()
    loadWords(controller.signal).then(setWords, (error: unknown) => {
      // Typing still works, with suggestions from the starter words only.
      if (!controller.signal.aborted) console.warn('Vision AI: daftar kata tidak termuat.', error)
    })
    loadLibrary(controller.signal).then(
      (library) => dispatch({ type: 'loadLibrary', library }),
      (error: unknown) => {
        // Without a library the menu simply does not offer PDFs.
        if (!controller.signal.aborted) console.warn('Vision AI: daftar PDF tidak termuat.', error)
      },
    )
    return () => controller.abort()
  }, [])

  const isWaiting = behind === 'waiting' || behind === 'waitingMenu'
  const waitedSeconds = useWaitedSeconds(session.reply?.id, isWaiting)
  const { announce } = gestures
  const wasWaiting = useRef(false)
  useEffect(() => {
    if (wasWaiting.current && behind === 'reading') announce('ready')
    if (wasWaiting.current && behind === 'failed') announce('trouble')
    wasWaiting.current = isWaiting
  }, [behind, isWaiting, announce])

  const { preview } = gestures
  const trial = session.screen === 'trial' ? session.trial : null
  useEffect(() => {
    preview(trial)
    if (!trial) return
    // A sensitivity that cannot be reached must not lock the person in.
    const timer = setTimeout(() => dispatch({ type: 'endTrial' }), trialMs)
    return () => clearTimeout(timer)
  }, [trial, preview])

  const measure = useCallback((view: PageSize) => dispatch({ type: 'measure', view }), [])
  const failDocument = useCallback(() => dispatch({ type: 'show', screen: 'documentFailed' }), [])

  function choose({ action }: Option) {
    if (action.type === 'recalibrate') {
      dispatch(isOverlay ? { type: 'closePanel' } : { type: 'show', screen: 'type' })
      gestures.recalibrate(action.method)
    } else if (action.type === 'toggleReturn') {
      const { settings } = gestures
      gestures.changeSettings({ ...settings, needsReturn: !settings.needsReturn })
    } else if (action.type === 'savePreset') {
      gestures.changeSettings({ ...gestures.settings, preset: action.preset })
      dispatch({ type: 'show', screen: 'settings' })
    } else dispatch(action)
  }

  const { gaze, progress } = gestures
  const returnState = gestures.settings.needsReturn
    ? 'Kembali ke tengah: wajib'
    : 'Tanpa kembali: aktif'
  const isCameraOn = gaze !== null && gaze.phase !== 'stopped'
  const { reply, page } = session
  const replyParts = replyPages(session)
  const isAnswer = isVision && session.screen === 'reading' && reply !== null
  const isReading = isAnswer && !offersGlances(replyParts[page]?.block)
  const isQuiet =
    isReading || (isVision && ['waiting', 'rest', 'document'].includes(session.screen))
  const isDocument = isVision && documentScreens.includes(session.screen)
  const isWatching = isVision && (session.screen === 'player' || session.screen === 'pausing')
  // The player stays loaded behind the panel, so closing it never loses the place.
  const isPlayer = isVision && playerScreens.includes(behind)
  const playing = isPlayer ? session.videos.opened : null
  // Text sits below a document or video that fills the middle.
  const isLow = isDocument || (isPlayer && !isOverlay)
  // Everything about PDFs and videos gives the content the room and narrows the keys.
  const isMedia = isLow || (isVision && browseScreens.includes(session.screen))
  const armed = armedLabel(options, progress)
  // Room for the edge keys. Reading and media use the full width instead.
  const hasEdges = !isMedia && !isQuiet
  const isCalibrating = gaze?.phase === 'calibrating' || gaze?.phase === 'retry'

  return (
    <main className="relative grid min-h-dvh place-items-center overflow-hidden">
      <h1 className="sr-only">Vision AI</h1>
      <video ref={video} muted playsInline className="hidden" />
      {isCalibrating ? (
        <CalibrationGuide state={gaze} />
      ) : (
        <>
          {isDocument && <Reader shelf={session.shelf} onMeasure={measure} onFail={failDocument} />}
          {playing && (
            <Player
              key={playing.id}
              videoId={playing.id}
              title={playing.title}
              videos={session.videos}
              isPausing={behind === 'pausing'}
              // Between the rails, because YouTube forbids covering its player.
              className={`absolute z-5 bg-ink ${isOverlay ? 'invisible' : ''} ${isWatching ? 'inset-x-4 top-[18dvh] bottom-28' : 'inset-x-[17%] top-[18dvh] bottom-48'}`}
              dispatch={dispatch}
            />
          )}
          {directions.map((direction) => (
            <EdgeOption
              key={direction}
              direction={direction}
              options={options}
              progress={progress}
              chosen={gestures.chosen}
              isQuiet={isQuiet}
              isRail={isMedia}
              onChoose={gestures.choose}
            />
          ))}
          <div
            className={`grid w-full justify-items-center gap-4 text-center ${isMedia ? 'px-[17%] pt-[18dvh] pb-28' : hasEdges ? 'px-6 pt-[40dvh] pb-60 sm:px-[25%] sm:py-44' : 'max-w-5xl px-6 pt-28 pb-60 sm:pb-44'} ${isLow ? 'pointer-events-none absolute inset-x-0 bottom-0 pt-0' : 'relative'}`}
          >
            {isVision || isOverlay || session.screen.startsWith('rest') ? (
              !isWatching && (
                <>
                  <ScreenContent
                    session={session}
                    candidates={candidates}
                    waiting={waitingText(waitedSeconds, reply?.isWeb ?? false)}
                  />
                  {session.screen === 'settings' && (
                    <p className="text-xl text-muted">{returnState}</p>
                  )}
                </>
              )
            ) : (
              <AreaContent area={area as keyof typeof areaTitles} />
            )}
            {!isAnswer && (
              <p
                aria-hidden="true"
                className={`min-h-8 text-2xl font-bold text-action ${isLow ? 'rounded-full bg-surface px-6 py-2 empty:hidden' : ''}`}
              >
                {armed}
              </p>
            )}
          </div>
        </>
      )}
      <footer
        className={`absolute bottom-3 z-20 flex flex-wrap items-center justify-center gap-3 ${isMedia ? 'inset-x-[17%]' : isQuiet ? 'inset-x-4' : 'inset-x-4 sm:inset-x-[24%]'}`}
      >
        {/* Always in the same place, however long the part above it is. */}
        {isAnswer && (
          <div className="flex w-full flex-wrap items-center justify-center gap-x-4 gap-y-2 pb-1 text-xl">
            <PageMarks
              count={replyParts.length}
              page={page}
              isGrowing={reply.status === 'streaming'}
            />
            <p className={armed ? 'font-bold text-action' : 'text-muted'}>
              {armed || readingText(page, replyParts.length, reply.status)}
            </p>
          </div>
        )}
        {area !== 'home' && (
          <button
            type="button"
            onClick={() => choose({ label: 'Beranda', action: { type: 'go', area: 'home' } })}
            className="min-h-11 rounded-full bg-surface px-5 py-2 text-lg font-bold focus-visible:outline-2"
          >
            Beranda
          </button>
        )}
        <p
          role="status"
          className={`text-base text-muted ${(isMedia || isQuiet) && !gaze ? 'sr-only' : ''}`}
        >
          {statusText(gaze)}
        </p>
        {!isCameraOn && (
          <button
            type="button"
            onClick={gestures.start}
            className="min-h-11 rounded-full bg-action px-6 py-2 text-lg font-bold text-action-foreground focus-visible:outline-2"
          >
            Mulai kendali mata
          </button>
        )}
        {!isCameraOn && (
          <Link href="/gaze" className="rounded text-lg underline focus-visible:outline-2">
            Latihan
          </Link>
        )}
        <SettingsPanel
          settings={gestures.settings}
          onChange={gestures.changeSettings}
          onRecalibrate={isCameraOn ? gestures.recalibrate : undefined}
        />
      </footer>
    </main>
  )
}

const areaTitles = { home: 'Pilih bagian', iot: 'Kontrol IoT' }

function AreaContent({ area }: { area: keyof typeof areaTitles }) {
  return (
    <div className="grid gap-3">
      <p className="text-4xl font-bold">{areaTitles[area]}</p>
      {area !== 'home' && <p className="text-xl text-muted">Belum dibuat.</p>}
    </div>
  )
}

function statusText(gaze: GazeState | null) {
  if (!gaze) return 'Tanpa kamera, pakai tombol panah. Tahan panah untuk pilihan bertanda Tahan.'
  if (gaze.phase === 'loading' || gaze.phase === 'stopped') return gaze.message
  if (gaze.phase !== 'tracking') return ''
  if (gaze.hasMoved) return 'Tengah layar belum terbaca. Lihat ke tengah atau tunggu titik biru.'
  return gaze.value === 'unreadable' ? 'Dijeda. Lihat ke tengah saat siap.' : 'Mata terbaca'
}
