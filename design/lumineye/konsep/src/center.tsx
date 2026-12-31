import { AudioLines, Coffee, Lightbulb, LightbulbOff } from 'lucide-react'
import { motion } from 'motion/react'
import type { ReactNode } from 'react'
import { Answer } from './answer'
import { Controls, Player, Shelf } from './media'
import { Scene } from './moon'
import { Cover, Reader } from './reader'
import { pdfs, tidied, videos } from './samples'
import { Trouble } from './trouble'
import {
  clock,
  completionOf,
  presets,
  targets,
  targetSeconds,
  textOf,
  type Session,
} from './screens'

const fade = {
  initial: { opacity: 0 },
  animate: { opacity: 1 },
  transition: { duration: 0.18 },
}
const spring = { type: 'spring', visualDuration: 0.32, bounce: 0.25 } as const

export function Center({
  session,
  isLooking,
  isReadable,
  status,
}: {
  session: Session
  isLooking: boolean
  isReadable: boolean
  status: string
}) {
  const { screen, pdf, video } = session
  switch (screen) {
    case 'centering':
    case 'calibrating':
      return <Target step={screen === 'centering' ? 0 : session.step} isReadable={isReadable} />
    case 'failed':
      return <Trouble session={session} />
    case 'waiting':
    case 'waitingMenu':
    case 'searching':
      return <Asked text={session.asked} />
    case 'searchReview':
    case 'confirm':
      return <Title>{session.proposal}</Title>
    case 'home':
      return <h1 className="text-5xl font-semibold tracking-tight">Lumineye</h1>
    case 'panel':
      return <Title>Panel kontrol</Title>
    case 'settings':
      return (
        <dl className="grid grid-cols-[auto_auto] gap-x-6 gap-y-3 text-start text-2xl">
          <dt className="text-muted">Sensitivitas</dt>
          <dd className="font-semibold">{presets[session.preset]}</dd>
          <dt className="text-muted">Kembali ke tengah</dt>
          <dd className="font-semibold">{session.needsCenter ? 'Wajib' : 'Tidak wajib'}</dd>
        </dl>
      )
    case 'sensitivity':
      return <Title>Sensitivitas</Title>
    case 'trial':
    case 'trialConfirm':
      return <Title>{presets[session.trial]}</Title>
    case 'calibration':
      return <Title>Kalibrasi</Title>
    case 'rest':
    case 'restMenu':
      return (
        <div className="grid justify-items-center gap-4 text-muted">
          <Coffee aria-hidden="true" className="size-12" strokeWidth={1.6} />
          <Title>Istirahat</Title>
        </div>
      )
    case 'quick':
      return <Title>Akses cepat</Title>
    case 'suggestions':
      return (
        <motion.p key={session.suggestion} {...fade} className="text-4xl font-semibold text-balance">
          {tidied[session.suggestion]}
        </motion.p>
      )
    case 'read':
    case 'readMenu':
      return <Answer session={session} />
    case 'source':
      return (
        <motion.blockquote {...fade} className="max-w-xl text-2xl leading-relaxed text-balance">
          “Contoh kutipan dari halaman web yang dipakai menjawab.”
        </motion.blockquote>
      )
    case 'shelf':
      return (
        <>
          <Shelf count={pdfs.length} at={pdf} offset={190} className="h-56 w-43">
            {(i) => <Cover index={i} />}
          </Shelf>
          <motion.p key={pdf} {...fade} className="text-2xl text-muted">
            {pdfs[pdf].about}
          </motion.p>
        </>
      )
    case 'pdfOpening':
    case 'pdf':
    case 'pdfMenu':
    case 'pdfZoom':
      return <Reader session={session} />
    case 'videos':
    case 'videoMenu':
      return (
        <>
          <Shelf count={videos.length} at={video} offset={270} className="aspect-video w-96">
            {(i) => <Scene share={0.2 + i * 0.25} />}
          </Shelf>
          <motion.div key={video} {...fade} className="grid gap-2">
            <Title>{videos[video].title}</Title>
            <p className="text-xl text-muted">
              {videos[video].channel} · {clock(videos[video].seconds)}
            </p>
          </motion.div>
        </>
      )
    case 'playerOpening':
    case 'buffering':
    case 'pausing':
    case 'player':
      return <Player session={session} isLooking={isLooking} status={status} />
    case 'controls':
    case 'seek':
    case 'jump':
      return <Controls session={session} />
    case 'iot':
    case 'iotMore':
      return (
        <ul className="flex gap-6">
          {session.switches.map((isOn, i) => (
            <li key={i}>
              <Lamp number={i + 1} isOn={isOn} />
            </li>
          ))}
        </ul>
      )
    case 'iotConfirm':
      return (
        <Lamp
          number={session.chosenSwitch + 1}
          isOn={session.switches[session.chosenSwitch]}
          isLarge
        />
      )
    case 'speaking':
      return (
        <>
          <Draft session={session} />
          <motion.span
            animate={{ scaleY: [0.6, 1.15, 0.8, 1, 0.6] }}
            transition={{ duration: 1.1, repeat: Infinity }}
          >
            <AudioLines aria-hidden="true" className="size-12" />
          </motion.span>
        </>
      )
    default:
      return <Draft session={session} />
  }
}

export function Draft({ session }: { session: Session }) {
  const { screen, draft } = session
  const isTyping = ['type', 'menu', 'words', 'digits'].includes(screen)
  const isQuiet = ['failed', 'tidying'].includes(screen)
  return (
    <p
      aria-label={textOf(draft)}
      className={`min-h-16 leading-snug font-semibold ${isQuiet ? 'text-3xl text-muted' : draft.length > 30 ? 'text-4xl' : 'text-5xl'}`}
    >
      {draft.map(({ id, char }) => (
        <motion.span
          key={id}
          layoutId={id}
          transition={spring}
          className={char === ' ' ? 'whitespace-pre-wrap' : 'inline-block'}
        >
          {char}
        </motion.span>
      ))}
      {screen === 'type' && (
        <span className="font-normal text-muted">{completionOf(session)}</span>
      )}
      {isTyping && (
        <span aria-hidden="true" className="ml-1 inline-block h-[0.9em] w-0.5 bg-ink align-middle" />
      )}
    </p>
  )
}

// The ring closes while the eyes rest on it, and starts over when they are lost.
function Target({ step, isReadable }: { step: number; isReadable: boolean }) {
  return (
    <motion.div
      className="fixed -translate-1/2 text-(--color-left)"
      initial={false}
      animate={targets[step]}
      transition={{ type: 'spring', visualDuration: 0.5, bounce: 0.15 }}
    >
      <svg aria-hidden="true" viewBox="0 0 100 100" className="size-24 -rotate-90">
        <circle cx="50" cy="50" r="12" fill="currentColor" />
        <circle cx="50" cy="50" r="42" fill="none" stroke="currentColor" strokeWidth="5" opacity="0.2" />
        {isReadable && (
          <motion.circle
            key={step}
            cx="50" cy="50" r="42" fill="none" stroke="currentColor" strokeWidth="5"
            strokeLinecap="round"
            initial={{ pathLength: 0 }}
            animate={{ pathLength: 1 }}
            transition={{ duration: targetSeconds, ease: 'linear' }}
          />
        )}
      </svg>
    </motion.div>
  )
}

export function Asked({ text }: { text: string }) {
  return <p className="text-3xl font-semibold text-balance text-muted">{text}</p>
}

function Title({ children }: { children: ReactNode }) {
  return <p className="text-4xl font-semibold text-balance">{children}</p>
}

function Lamp({ number, isOn, isLarge }: { number: number; isOn: boolean; isLarge?: boolean }) {
  const Icon = isOn ? Lightbulb : LightbulbOff
  return (
    <motion.div
      layoutId={`lamp-${number}`}
      transition={spring}
      className={`grid justify-items-center gap-2 ${isOn ? 'text-up' : 'text-muted'}`}
    >
      <span className="relative grid place-items-center">
        <motion.span
          className="absolute size-[180%] rounded-full bg-radial from-up/50 to-transparent to-70%"
          initial={false}
          animate={{ opacity: isOn ? 1 : 0, scale: isOn ? 1 : 0.5 }}
          transition={spring}
        />
        <Icon
          aria-hidden="true"
          className={`relative ${isLarge ? 'size-20' : 'size-11'}`}
          strokeWidth={1.6}
        />
      </span>
      <span className={`whitespace-nowrap ${isLarge ? 'text-3xl' : 'text-lg'}`}>
        {isLarge ? 'Saklar ' : ''}
        {number} {isOn ? 'menyala' : 'mati'}
      </span>
    </motion.div>
  )
}
