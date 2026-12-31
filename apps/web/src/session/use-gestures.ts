import { useCallback, useEffect, useRef, useState, type RefObject } from 'react'
import {
  defaultSettings,
  dwellTiming,
  loadSettings,
  reaches,
  saveSettings,
  type GazeSettings,
} from '../gaze/gaze-settings'
import { startGazeSession, type GazeState } from '../gaze/gaze-session'
import { webcamTiming, type GazeMode } from '../gaze/webcam-timing'
import { createFilter, type Direction, type GestureProgress } from '../interaction/select-gesture'
import { createGestureSound } from './gesture-sound'
import { availableGestures, type Option, type Options, type Recalibrate } from './options'

const modes = { center: 'mobilegaze', full: 'landmarks' } as const satisfies Record<
  Recalibrate['method'],
  GazeMode
>
const keyTiming = webcamTiming[modes.center]
const commands = {
  'select(1)': ['short', 'left'],
  'select(2)': ['short', 'up'],
  'select(3)': ['short', 'right'],
  'hold(1)': ['long', 'left'],
  menu: ['long', 'up'],
  'hold(3)': ['long', 'right'],
} as const
const arrowKeys: Record<string, Direction> = {
  ArrowLeft: 'left',
  ArrowUp: 'up',
  ArrowRight: 'right',
}

export type Chosen = { direction: Direction | null; count: number }

// Turns gaze and arrow keys into the options that the current screen offers.
export function useGestures(
  video: RefObject<HTMLVideoElement | null>,
  screen: string,
  options: Options,
  choose: (option: Option) => void,
) {
  const [gaze, setGaze] = useState<GazeState | null>(null)
  const [progress, setProgress] = useState<GestureProgress | undefined>()
  // Counts up so that repeating the same gesture shows its confirmation again.
  const [chosen, setChosen] = useState<Chosen>({ direction: null, count: 0 })
  const camera = useRef<ReturnType<typeof startGazeSession> | null>(null)
  const sound = useRef<ReturnType<typeof createGestureSound> | null>(null)
  const filter = useRef<ReturnType<typeof createFilter> | null>(null)
  const [settings, setSettings] = useState<GazeSettings>(defaultSettings)
  const currentSettings = useRef(settings)
  const method = useRef<Recalibrate['method']>('center')
  const available = availableGestures(options)
  const screenId = [screen, ...available.short, '/', ...available.long].join(' ')
  const latest = useRef({ screenId, available, options, choose })

  useEffect(() => {
    latest.current = { screenId, available, options, choose }
    filter.current?.changeScreen(screenId, available)
  })

  const buildFilter = useCallback(() => {
    const { needsReturn } = currentSettings.current
    const timing = webcamTiming[modes[method.current]]
    filter.current = createFilter(
      needsReturn ? timing : { ...timing, ...dwellTiming },
      latest.current.screenId,
      latest.current.available,
      { needsReturn },
    )
  }, [])

  const applySettings = useCallback(
    (next: GazeSettings) => {
      currentSettings.current = next
      setSettings(next)
      setProgress(undefined)
      buildFilter()
    },
    [buildFilter],
  )

  // Stored choices are read after the first paint, because the server has none.
  useEffect(() => {
    const timer = setTimeout(() => applySettings(loadSettings()))
    return () => clearTimeout(timer)
  }, [applySettings])

  const run = useCallback((length: 'short' | 'long', direction: Direction) => {
    const option = latest.current.options[length][direction]
    if (!option) return
    sound.current?.play('done')
    setChosen(({ count }) => ({ direction, count: count + 1 }))
    latest.current.choose(option)
  }, [])

  useEffect(() => {
    let pressed: { key: string; atMs: number } | undefined
    let frame = 0

    // Shows the same progress as a glance, so the screen can be judged without a camera.
    function showHold() {
      if (!pressed) return
      const direction = arrowKeys[pressed.key]
      const { short, long } = latest.current.available
      const { selectMs, menuMs } = keyTiming
      const heldMs = performance.now() - pressed.atMs
      const canHold = long.includes(direction)
      const isShortReady = heldMs >= selectMs && short.includes(direction)
      setProgress(
        canHold || short.includes(direction)
          ? {
              direction,
              armed: canHold && heldMs >= menuMs ? 'long' : isShortReady ? 'short' : 'none',
              fraction: Math.min(1, heldMs / (canHold ? menuMs : selectMs)),
            }
          : undefined,
      )
      frame = requestAnimationFrame(showHold)
    }
    function cancel() {
      if (!pressed) return
      pressed = undefined
      cancelAnimationFrame(frame)
      setProgress(undefined)
    }
    function press(event: KeyboardEvent) {
      // Arrow keys belong to the settings panel while it has the focus.
      if (!(event.key in arrowKeys) || (event.target as Element).closest?.('dialog')) return
      event.preventDefault()
      if (event.repeat) return
      cancel()
      pressed = { key: event.key, atMs: performance.now() }
      showHold()
    }
    function release(event: KeyboardEvent) {
      if (pressed?.key !== event.key) return
      const isLong = performance.now() - pressed.atMs >= keyTiming.menuMs
      const direction = arrowKeys[event.key]
      cancel()
      run(isLong && latest.current.options.long[direction] ? 'long' : 'short', direction)
    }
    window.addEventListener('keydown', press)
    window.addEventListener('keyup', release)
    window.addEventListener('blur', cancel)
    return () => {
      window.removeEventListener('keydown', press)
      window.removeEventListener('keyup', release)
      window.removeEventListener('blur', cancel)
      cancel()
    }
  }, [run])

  const stop = useCallback(() => {
    camera.current?.close()
    camera.current = null
    sound.current?.close()
    sound.current = null
    setProgress(undefined)
  }, [])

  useEffect(() => {
    function resize() {
      camera.current?.resized()
    }
    window.addEventListener('resize', resize)
    return () => {
      window.removeEventListener('resize', resize)
      stop()
    }
  }, [stop])

  function start() {
    if (!video.current || camera.current) return
    if (!navigator.mediaDevices || !('requestVideoFrameCallback' in HTMLVideoElement.prototype)) {
      setGaze({ phase: 'stopped', message: 'Gunakan Chrome atau Edge melalui localhost.' })
      return
    }
    sound.current = createGestureSound()
    buildFilter()
    let armed: GestureProgress['armed'] = 'none'

    function interrupted() {
      filter.current?.interrupt()
      armed = 'none'
      setProgress(undefined)
    }

    const reach = () => reaches[currentSettings.current.preset]
    const callbacks: Parameters<typeof startGazeSession>[2] = {
      state(state) {
        setGaze(state)
        if (state.phase === 'stopped') stop()
      },
      interrupted,
      sample(value, capturedAtMs, nowMs) {
        const { screenId } = latest.current
        const result = filter.current?.push({ value, screenId, capturedAtMs }, nowMs)
        const next = filter.current?.progress()
        if (next && next.armed !== armed && next.armed !== 'none') sound.current?.play(next.armed)
        armed = next?.armed ?? 'none'
        setProgress(next)
        if (result && result.type !== 'cancel') {
          const [length, direction] = commands[result.type]
          run(length, direction)
        }
      },
    }
    camera.current = startGazeSession(video.current, modes[method.current], callbacks, reach)
  }

  function recalibrate(next: Recalibrate['method']) {
    if (!camera.current || next === method.current) {
      method.current = next
      camera.current?.recalibrate()
      return
    }
    // The other method needs its own model, so the camera starts again.
    stop()
    method.current = next
    start()
  }

  // Tries a sensitivity without saving it. Null returns to the saved one.
  const preview = useCallback(
    (preset: GazeSettings['preset'] | null) => {
      currentSettings.current = preset ? { ...settings, preset } : settings
    },
    [settings],
  )

  // Silent until the camera starts, because browsers only allow sound after a click.
  const announce = useCallback((tone: 'ready' | 'trouble') => sound.current?.play(tone), [])

  return {
    announce,
    preview,
    gaze,
    progress,
    chosen,
    start,
    recalibrate,
    choose: run,
    settings,
    changeSettings: (next: GazeSettings) => {
      applySettings(next)
      saveSettings(next)
    },
  }
}
