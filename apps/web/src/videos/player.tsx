'use client'

import { useEffect, useRef, type Dispatch } from 'react'
import type { Failure, PlayerStatus, VideoAction, Videos } from './videos'

let api: Promise<typeof YT> | undefined
const pauseTimeoutMs = 2_500

function loadApi() {
  api ??= new Promise<typeof YT>((resolve, reject) => {
    const script = document.createElement('script')
    script.src = 'https://www.youtube.com/iframe_api'
    script.onerror = () => {
      // Lets "Coba lagi" load it again.
      api = undefined
      script.remove()
      reject(new Error('YouTube IFrame API'))
    }
    Object.assign(window, { onYouTubeIframeAPIReady: () => resolve(window.YT) })
    document.head.append(script)
  })
  return api
}

// The official player. Nothing may cover it, so all options stay outside its frame.
export function Player({
  videoId,
  title,
  videos: { command, seconds, status },
  isPausing,
  className,
  dispatch,
}: {
  videoId: string
  title: string
  videos: Videos
  isPausing: boolean
  className: string
  dispatch: Dispatch<VideoAction>
}) {
  const frame = useRef<HTMLDivElement>(null)
  const player = useRef<YT.Player | null>(null)
  // Read when the player is ready, which is later than this render.
  const wanted = useRef({ seconds, status })
  useEffect(() => {
    wanted.current = { seconds, status }
  })

  useEffect(() => {
    let isOpen = true
    let created: YT.Player | undefined
    const start = Math.floor(wanted.current.seconds)
    // The API replaces this element with its iframe, so React must not own it.
    const place = document.createElement('div')
    frame.current?.append(place)

    loadApi().then(
      (youtube) => {
        if (!isOpen) return
        created = new youtube.Player(place, {
          width: '100%',
          height: '100%',
          videoId,
          playerVars: {
            start,
            playsinline: 1,
            rel: 0,
            fs: 0,
            // Arrow keys belong to the app.
            disablekb: 1,
            hl: 'id',
            cc_lang_pref: 'id',
            cc_load_policy: 1,
            origin: window.location.origin,
          },
          events: {
            onReady({ target }) {
              if (!isOpen) return
              player.current = target
              target.getIframe().title = `Video YouTube: ${title}`
              const { seconds: startSeconds, status: wantedStatus } = wanted.current
              if (Math.abs(startSeconds - start) > 1) target.cueVideoById({ videoId, startSeconds })
              // A resumed video waits, paused, until it is asked to play.
              if (wantedStatus === 'loading') target.playVideo()
            },
            onStateChange({ data, target }) {
              const status = statusOf(data)
              if (!isOpen || !status) return
              const [seconds, duration] = [target.getCurrentTime(), target.getDuration()]
              dispatch({ type: 'playerChanged', status, seconds, duration })
            },
            onAutoplayBlocked() {
              if (isOpen) dispatch({ type: 'playerBlocked' })
            },
            onError({ data }) {
              if (isOpen) dispatch({ type: 'playerFailed', failure: failureOf(data) })
            },
          },
        })
      },
      () => {
        if (isOpen) dispatch({ type: 'playerFailed', failure: 'other' })
      },
    )
    return () => {
      isOpen = false
      player.current = null
      created?.destroy()
      place.remove()
    }
  }, [videoId, title, dispatch])

  useEffect(() => {
    const target = player.current
    if (!command || !target) return
    switch (command.type) {
      case 'play':
        target.playVideo()
        break
      case 'playMuted':
        // Browsers always allow silent playback, so this works without a click.
        target.mute()
        target.playVideo()
        break
      case 'pause':
        target.pauseVideo()
        break
      case 'seek':
        // Seeking before the first play would start the video.
        if ([-1, 5].includes(target.getPlayerState())) {
          target.cueVideoById({ videoId, startSeconds: command.seconds })
          break
        }
        target.seekTo(command.seconds, true)
        // Seeking after the end would start the video again.
        target.pauseVideo()
        break
    }
  }, [command, videoId])

  useEffect(() => {
    if (!isPausing) return
    const timer = setTimeout(() => {
      // A video that never started again is already paused and reports no change.
      const target = player.current
      const status = target ? statusOf(target.getPlayerState()) : undefined
      if (!target || !status || status === 'playing') return dispatch({ type: 'pauseTimedOut' })
      const [seconds, duration] = [target.getCurrentTime(), target.getDuration()]
      dispatch({ type: 'playerChanged', status, seconds, duration })
    }, pauseTimeoutMs)
    return () => clearTimeout(timer)
  }, [isPausing, dispatch])

  return <div ref={frame} className={className} />
}

// Buffering and cueing are not reported, because neither changes what the user can do.
function statusOf(state: YT.PlayerState): PlayerStatus | undefined {
  return ({ 0: 'ended', 1: 'playing', 2: 'paused' } as Partial<Record<number, PlayerStatus>>)[state]
}

function failureOf(code: number): Failure {
  if (code === 101 || code === 150) return 'embedding'
  return code === 100 ? 'missing' : 'other'
}
