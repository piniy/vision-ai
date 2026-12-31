import { CloudOff, EyeOff, LayoutList, Moon, Sun, Volume2, VolumeX } from 'lucide-react'
import { AnimatePresence, LayoutGroup, motion, MotionConfig } from 'motion/react'
import { useEffect, useEffectEvent, useRef, useState } from 'react'
import { TextMorph } from 'torph/react'
import { Center } from './center'
import { EdgeKey, holdSeconds, type Look } from './edge-key'
import { Iris, Parts } from './iris'
import { PageMap } from './reader'
import { pdfPages, pdfs, tidied, videos } from './samples'
import {
  autoNext,
  directions,
  hasEnded,
  isGrowing,
  isMeasuring,
  partsAt,
  optionsFor,
  start,
  targets,
  type Direction,
  type Screen,
  type Session,
} from './screens'
import { play } from './sound'
import { states } from './states'

const arrows: Record<string, Direction> = { ArrowLeft: 'left', ArrowUp: 'up', ArrowRight: 'right' }
const drift = { left: { x: -26, y: 0 }, up: { x: 0, y: -18 }, right: { x: 26, y: 0 } }
const busy: Screen[] = ['waiting', 'waitingMenu', 'tidying', 'searching']
const pages: Screen[] = ['pdfOpening', 'pdf', 'pdfMenu', 'pdfZoom']
const players: Screen[] = ['playerOpening', 'buffering', 'pausing', 'player']
// These have their own picture in the middle, so the dot would only be noise.
const withoutDot: Screen[] = [
  ...pages, ...players, 'read', 'readMenu', 'shelf', 'videos', 'videoMenu', 'controls', 'seek', 'jump',
  'failed', 'centering', 'calibrating',
]

export function App() {
  const [session, setSession] = useState(start)
  const [look, setLook] = useState<Look | null>(null)
  // 'returning' waits for the eyes to settle in the middle before a glance counts again.
  const [signal, setSignal] = useState<'readable' | 'lost' | 'returning'>('readable')
  const [hasSound, setHasSound] = useState(true)
  const [isDark, setIsDark] = useState(false)
  const timers = useRef<number[]>([])
  const options = optionsFor(session)
  const { screen } = session

  const begin = useEffectEvent((direction: Direction) => {
    const { short, long } = options[direction] ?? {}
    if (look || signal !== 'readable' || (!short && !long)) return
    const reach = (stage: 'short' | 'long') =>
      window.setTimeout(() => {
        setLook({ direction, stage })
        if (hasSound) play(stage)
      }, holdSeconds[stage] * 1000)
    timers.current = [...(short ? [reach('short')] : []), ...(long ? [reach('long')] : [])]
    setLook({ direction, stage: 'seen' })
    if (hasSound) play('seen')
  })

  // Looking back to the center runs what was ready. Losing the signal never does.
  const end = useEffectEvent((isConfirmed: boolean) => {
    if (!look) return
    timers.current.forEach(clearTimeout)
    setLook(null)
    if (!isConfirmed || look.stage === 'seen') return
    const next = options[look.direction]?.[look.stage]?.next
    if (!next) return
    setSession({ ...session, notice: '', ...next })
    if (hasSound) play('done')
  })

  const advance = useEffectEvent(() => {
    const auto = autoNext(session)
    if (!auto) return
    // A glance started on the old screen must not choose something on the new one.
    if (auto.next.screen) end(false)
    const isAnswer = screen === 'waiting' && auto.next.screen === 'read'
    if (isAnswer && hasSound) play('ready')
    if (auto.next.screen === 'failed' && hasSound) play('trouble')
    setSession({ ...session, ...(auto.next.screen && screen !== 'playerOpening' ? { notice: '' } : {}), ...auto.next })
  })
  const isReadable = signal === 'readable'
  const isPaused = isMeasuring(session) && !isReadable
  useEffect(() => {
    const auto = autoNext(session)
    if (!auto || isPaused) return
    const timer = window.setTimeout(advance, auto.ms)
    return () => clearTimeout(timer)
  }, [session, isPaused])

  useEffect(() => {
    if (signal !== 'returning') return
    const timer = window.setTimeout(() => setSignal('readable'), 900)
    return () => clearTimeout(timer)
  }, [signal])

  useEffect(() => {
    const down = (event: KeyboardEvent) => {
      if (event.key === 'Escape') end(false)
      const direction = arrows[event.key]
      if (!direction) return
      event.preventDefault()
      if (!event.repeat) begin(direction)
    }
    const up = (event: KeyboardEvent) => {
      if (arrows[event.key]) end(true)
    }
    const lose = () => end(false)
    window.addEventListener('keydown', down)
    window.addEventListener('keyup', up)
    window.addEventListener('blur', lose)
    return () => {
      window.removeEventListener('keydown', down)
      window.removeEventListener('keyup', up)
      window.removeEventListener('blur', lose)
    }
  }, [])

  useEffect(() => {
    document.documentElement.dataset.theme = isDark ? 'dark' : 'light'
  }, [isDark])

  const ready = look && look.stage !== 'seen' ? options[look.direction]?.[look.stage] : undefined
  const tone = look ? `var(--color-${look.direction})` : 'var(--color-ink)'
  const isPlayer = players.includes(screen)
  const isPage = pages.includes(screen)
  const signalText =
    signal === 'lost' ? 'Mata tidak terbaca. Lirikan dijeda, semuanya masih ada.' : 'Terbaca lagi. Lihat ke tengah.'
  const isBusy = busy.includes(screen)
  const readyText = ready ? `${ready.label} siap, lihat ke tengah` : ''
  let place = 'inset-x-[24%] top-[30%] bottom-20 justify-center gap-7'
  if (screen === 'read' || screen === 'readMenu') place = 'inset-x-[19%] top-28 bottom-20 gap-5'
  if (isPlayer) place = 'inset-x-14 top-14 bottom-20'
  if (isMeasuring(session)) place = 'inset-x-[24%] top-[60%] bottom-20'
  if (isPage) place = 'inset-x-[19%] top-36 bottom-20 gap-4'

  return (
    <MotionConfig reducedMotion="user">
      <LayoutGroup>
        <main className="relative isolate h-dvh overflow-hidden bg-page font-sans text-ink select-none">
          {directions.map((direction) => (
            <EdgeKey
              key={direction}
              direction={direction}
              option={options[direction]}
              look={look}
              isHidden={!isReadable}
            />
          ))}
          <div className={`absolute flex flex-col items-center text-center ${place}`}>
            {!withoutDot.includes(screen) && (
              <span className="relative grid size-14 shrink-0 place-items-center">
                <AnimatePresence>
                  {isBusy && <Iris key="iris" className="absolute size-14" />}
                </AnimatePresence>
                <motion.span
                  aria-hidden="true"
                  className="size-3.5 rounded-full border-2"
                  animate={{
                    ...(look ? drift[look.direction] : { x: 0, y: 0 }),
                    borderColor: tone,
                    // A hollow dot: the eyes are not being read.
                    backgroundColor: isReadable ? tone : 'var(--color-page)',
                  }}
                  transition={{ type: 'spring', visualDuration: 0.18, bounce: 0.3 }}
                />
              </span>
            )}
            <Center session={session} isLooking={look !== null} isReadable={isReadable} status={isReadable ? readyText : signalText} />
            {!isPlayer && (
              <div className="flex shrink-0 items-center gap-3">
                {isPage && screen !== 'pdfOpening' && <PageMap session={session} />}
                {(screen === 'read' || screen === 'readMenu') && (
                  <Parts total={session.ready} at={session.page} isGrowing={isGrowing(session)} />
                )}
                {screen === 'pdfOpening' && <Iris className="size-6" />}
                <TextMorph className={`text-xl ${ready || !isReadable ? 'font-semibold text-ink' : 'text-muted'}`}>
                  {!isReadable ? signalText : readyText || session.notice || hintFor(session)}
                </TextMorph>
              </div>
            )}
          </div>
          <footer className="absolute inset-x-0 bottom-5 flex justify-center gap-2 text-muted">
            <button
              type="button"
              popoverTarget="states"
              aria-label="Daftar keadaan"
              className="grid size-11 cursor-pointer place-items-center rounded-full hover:text-ink focus-visible:outline-2"
            >
              <LayoutList className="size-5" />
            </button>
            <Toggle label="Suara" onToggle={() => setHasSound(!hasSound)}>
              {hasSound ? <Volume2 className="size-5" /> : <VolumeX className="size-5" />}
            </Toggle>
            <Toggle label="Tema" onToggle={() => setIsDark(!isDark)}>
              {isDark ? <Sun className="size-5" /> : <Moon className="size-5" />}
            </Toggle>
            <Toggle
              label={signal === 'lost' ? 'Mata terbaca lagi' : 'Simulasikan mata hilang'}
              isOn={signal === 'lost'}
              onToggle={() => {
                end(false)
                setSignal(signal === 'lost' ? 'returning' : 'lost')
              }}
            >
              <EyeOff className="size-5" />
            </Toggle>
            <Toggle
              label="Gagalkan proses berikutnya"
              isOn={session.willFail}
              onToggle={() => setSession({ ...session, willFail: !session.willFail })}
            >
              <CloudOff className="size-5" />
            </Toggle>
          </footer>
          <States
            onChoose={(next) => {
              end(false)
              setSession({ ...start, ...next })
            }}
          />
        </main>
      </LayoutGroup>
    </MotionConfig>
  )
}

function States({ onChoose }: { onChoose: (next: Partial<Session>) => void }) {
  return (
    <div
      id="states"
      popover="auto"
      className="fixed inset-auto bottom-20 left-1/2 max-h-[75dvh] w-[min(56rem,92vw)] -translate-x-1/2 overflow-auto rounded-3xl bg-page p-7 text-ink shadow-2xl shadow-black/30"
    >
      <div className="grid grid-cols-3 gap-6">
        {states.map(({ group, items }) => (
          <section key={group}>
            <h2 className="px-3 pb-2 text-lg font-semibold">{group}</h2>
            {items.map(([label, next]) => (
              <button
                key={label}
                type="button"
                popoverTarget="states"
                popoverTargetAction="hide"
                onClick={() => onChoose(next)}
                className="block w-full cursor-pointer rounded-lg px-3 py-1.5 text-start text-lg text-muted hover:bg-ink/8 hover:text-ink focus-visible:outline-2"
              >
                {label}
              </button>
            ))}
          </section>
        ))}
      </div>
    </div>
  )
}

// A changing number near the resting point pulls the eyes, so it moves every five seconds only.
function waitingText({ waited, kind }: Session): string {
  const seconds = Math.floor(waited / 5) * 5
  if (seconds >= 10) return `Masih berjalan, ${seconds} detik. Tahan ke atas untuk pilihan`
  if (seconds >= 5) return `Masih berjalan, ${seconds} detik`
  return kind === 'web' ? 'Mencari di web' : 'Menyiapkan jawaban'
}

function hintFor(session: Session): string {
  const { screen, path, page, purpose, area } = session
  switch (screen) {
    case 'centering':
      return 'Lihat titik di tengah'
    case 'calibrating':
      return `Ikuti titiknya, ${session.step + 1} dari ${targets.length}`
    case 'confirm':
      return 'Kirim pertanyaan ini?'
    case 'failed':
      return ''
    case 'home':
      return 'Tahan tombol panah untuk melirik, lepas untuk kembali'
    case 'type':
      if (path.length) return path.length === 1 ? 'Pilih tiga huruf' : 'Pilih huruf'
      if (area === 'talk') return 'Tulis kalimat untuk dibacakan'
      return purpose === 'pdf' ? `Tanya: ${pdfs[session.pdf].title}` : 'Tulis apa yang kamu cari'
    case 'quick':
      return 'Lanjutkan yang terakhir dibuka'
    case 'words':
      return 'Pilih kata'
    case 'digits':
      return 'Pilih angka'
    case 'review':
      if (area === 'talk') return 'Bacakan kalimat ini?'
      return purpose === 'pdf' ? 'Tanyakan ke PDF ini?' : 'Tanya AI, atau cari videonya?'
    case 'searchReview':
      return 'Kirim kueri ini ke pencarian web?'
    case 'tidying':
      return 'Merapikan kalimat'
    case 'suggestions':
      return `Usulan ${session.suggestion + 1} dari ${tidied.length}, belum dikirim`
    case 'speaking':
      return 'Sedang dibacakan (simulasi, tanpa suara)'
    case 'spoken':
      return 'Sudah dibacakan'
    case 'waiting':
    case 'waitingMenu':
      return waitingText(session)
    case 'read':
      if (session.isCut && page === session.ready - 1)
        return 'Jawaban terputus di sini. Bagian ini tetap tersimpan'
      if (isGrowing(session))
        return page === session.ready - 1 ? 'Bagian berikutnya sedang disusun' : `Bagian ${page + 1}`
      return `Bagian ${page + 1} dari ${session.ready}`
    case 'pdfOpening':
      return 'Membuka PDF'
    case 'pdfZoom':
      return ['Satu halaman', 'Sedang', 'Selebar layar'][session.zoom]
    case 'source':
      return 'Web, contoh.id'
    case 'shelf':
      return `PDF ${session.pdf + 1} dari ${pdfs.length}`
    case 'pdf':
      return partsAt[session.zoom] > 1
        ? `Halaman ${session.pdfPage + 1} dari ${pdfPages.length}, bagian ${session.part + 1} dari ${partsAt[session.zoom]}`
        : `Halaman ${session.pdfPage + 1} dari ${pdfPages.length}`
    case 'searching':
      return 'Mencari video'
    case 'videos':
      return `Contoh video ${session.video + 1} dari ${videos.length}`
    case 'controls':
      return hasEnded(session) ? 'Video selesai' : 'Dijeda'
    case 'seek':
      return 'Geser waktu'
    case 'jump':
      return 'Lompat ke bagian mana?'
    case 'rest':
      return 'Kamu bebas melihat ke mana saja'
    case 'restMenu':
      return 'Sudah selesai?'
    case 'trial':
      return 'Coba lirik salah satu arah'
    case 'trialConfirm':
      return 'Pakai sensitivitas ini?'
    case 'iotConfirm':
      return session.switches[session.chosenSwitch] ? 'Matikan sekarang?' : 'Nyalakan sekarang?'
    case 'iot':
    case 'iotMore':
      return 'Kontrol IoT (simulasi)'
    default:
      return 'Pilih dengan melirik'
  }
}

function Toggle({
  label,
  isOn,
  onToggle,
  children,
}: {
  label: string
  isOn?: boolean
  onToggle: () => void
  children: React.ReactNode
}) {
  return (
    <button
      type="button"
      aria-label={label}
      aria-pressed={isOn}
      title={label}
      onClick={onToggle}
      className="grid size-11 cursor-pointer place-items-center rounded-full aria-pressed:bg-ink aria-pressed:text-page hover:text-ink focus-visible:outline-2"
    >
      {children}
    </button>
  )
}
