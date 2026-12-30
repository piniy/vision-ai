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
import { openedVideo, playerScreens } from '../videos/videos'
import { CalibrationGuide } from './calibration-guide'
import { EdgeOption } from './edge-option'
import { areaOptions, directions, optionsFor, type Option } from './options'
import { armedLabel, ScreenContent } from './screen-content'
import { initialSession, reduce, replyPages, type Area } from './session'
import { SettingsPanel } from './settings-panel'
import { useAnswer } from './use-answer'
import { useGestures } from './use-gestures'
import { useTidy } from './use-tidy'

const documentScreens = ['document', 'documentMenu', 'documentMore', 'documentZoom']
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
  const [area, setArea] = useState<Area>('home')
  const isVision = area === 'vision'
  const options = area === 'vision' ? optionsFor(session, candidates) : areaOptions[area]
  const gestures = useGestures(video, isVision ? session.screen : area, options, choose)
  useAnswer(session, dispatch)
  useTidy(session, dispatch)
  useVideoSearch(session.videos, session.screen === 'videoSearching', dispatch)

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

  const measure = useCallback((view: PageSize) => dispatch({ type: 'measure', view }), [])
  const failDocument = useCallback(() => dispatch({ type: 'show', screen: 'documentFailed' }), [])

  function choose({ action }: Option) {
    if (action.type === 'go') {
      dispatch(action)
      setArea(action.area)
    } else if (action.type === 'recalibrate') {
      dispatch({ type: 'show', screen: 'type' })
      gestures.recalibrate(action.method)
    } else dispatch(action)
  }

  const { gaze, progress } = gestures
  const isCameraOn = gaze !== null && gaze.phase !== 'stopped'
  const block = replyPages(session)[session.page]?.block
  const isReading = isVision && session.screen === 'reading' && !offersGlances(block)
  const isQuiet =
    isReading || (isVision && ['waiting', 'rest', 'document'].includes(session.screen))
  const isDocument = isVision && documentScreens.includes(session.screen)
  const isWatching = isVision && (session.screen === 'player' || session.screen === 'pausing')
  const isPlayer = isVision && playerScreens.includes(session.screen)
  const playing = isPlayer ? openedVideo(session.videos) : undefined
  // Text sits below a document or video that fills the middle.
  const isLow = isDocument || isPlayer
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
              isPausing={session.screen === 'pausing'}
              // Between the rails, because YouTube forbids covering its player.
              className={`absolute z-5 bg-ink ${isWatching ? 'inset-x-4 top-[18dvh] bottom-28' : 'inset-x-[17%] top-[18dvh] bottom-48'}`}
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
            className={`grid w-full justify-items-center gap-4 text-center ${isMedia ? 'px-[17%] pt-[18dvh] pb-28' : hasEdges ? 'px-[25%] pt-[30dvh] pb-32' : 'max-w-5xl px-6 py-36'} ${isLow ? 'pointer-events-none absolute inset-x-0 bottom-0 pt-0' : 'relative'}`}
          >
            {isVision ? (
              !isWatching && <ScreenContent session={session} candidates={candidates} />
            ) : (
              <AreaContent area={area} />
            )}
            <p
              aria-hidden="true"
              className={`min-h-8 text-2xl font-bold text-action ${isLow ? 'rounded-full bg-surface px-6 py-2 empty:hidden' : ''}`}
            >
              {armed}
            </p>
          </div>
        </>
      )}
      <footer
        className={`absolute bottom-3 z-20 flex flex-wrap items-center justify-center gap-3 ${isMedia ? 'inset-x-[17%]' : 'inset-x-[24%]'}`}
      >
        {area !== 'home' && (
          <button
            type="button"
            onClick={() => choose({ label: 'Beranda', action: { type: 'go', area: 'home' } })}
            className="min-h-11 rounded-full bg-surface px-5 py-2 text-lg font-bold focus-visible:outline-2"
          >
            Beranda
          </button>
        )}
        <p role="status" className={`text-base text-muted ${isMedia && !gaze ? 'sr-only' : ''}`}>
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

const areaTitles = { home: 'Pilih bagian', talk: 'Percakapan', iot: 'Kontrol IoT' }

function AreaContent({ area }: { area: Exclude<Area, 'vision'> }) {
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
