import { motion } from 'motion/react'
import type { CSSProperties } from 'react'
import { Moon } from './moon'
import { pdfPages, pdfs, quote } from './samples'
import { partsAt, type Session } from './screens'

const tall = 1.3
const widths = [`calc(100cqh / ${tall})`, '75cqw', '100cqw']

export function Reader({ session }: { session: Session }) {
  const { screen, pdf, pdfPage, part, zoom, isCited } = session
  const parts = partsAt[zoom]
  const isOpening = screen === 'pdfOpening'
  const { heading, body, hasFigure } = pdfPages[pdfPage]
  // How far the paper moves up to show a part. The last part ends exactly at the page end.
  const shift = (at: number) =>
    `max(0px, var(--w) * ${tall} - 100cqh) * ${parts > 1 ? at / (parts - 1) : 0}`
  return (
    <div className="min-h-0 w-full flex-1 [container-type:size]">
      <motion.div
        className="mx-auto h-full overflow-hidden rounded-lg shadow-xl shadow-black/15"
        style={{ '--w': widths[zoom], width: 'var(--w)' } as CSSProperties}
        initial={false}
        animate={{ opacity: screen === 'pdfMenu' ? 0.35 : 1 }}
        transition={{ duration: 0.18 }}
      >
        <article
          className="paper relative bg-paper text-start text-[#14202e]"
          style={{
            height: `calc(var(--w) * ${tall})`,
            padding: 'calc(var(--w) * 0.07)',
            fontSize: 'calc(var(--w) * 0.031)',
            transform: `translateY(calc(${shift(part)} * -1))`,
          }}
        >
          <p className="text-[0.75em] text-[#4a5a6e]">{pdfs[pdf].title}</p>
          {isOpening ? (
            <Blank />
          ) : (
            <motion.div
              key={pdfPage}
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              transition={{ duration: 0.2 }}
              className="mt-[1.2em] grid gap-[1.1em] leading-[1.6]"
            >
              <h2 className="text-[1.5em] leading-tight font-semibold">{heading}</h2>
              {body.map((text) => (
                <p key={text}>
                  {isCited && text === quote ? (
                    <mark className="rounded-sm bg-[#ffe08a] box-decoration-clone px-[0.15em] text-inherit">
                      {text}
                    </mark>
                  ) : (
                    text
                  )}
                </p>
              ))}
              {hasFigure && (
                <figure className="mt-[0.5em] flex justify-between rounded-[0.5em] bg-[#0b1220] p-[1.2em]">
                  {[0.04, 0.15, 0.25, 0.38, 0.5, 0.62, 0.75, 0.85].map((phase) => (
                    <Moon key={phase} phase={phase} className="w-[9%]" />
                  ))}
                </figure>
              )}
            </motion.div>
          )}
          {/* Marks where the last part ended, so the eyes find the next line. */}
          {part > 0 && (
            <span
              aria-hidden="true"
              className="absolute left-0 h-1 w-[4%] rounded-r-full bg-[#7a2e7e]"
              style={{ top: `calc(${shift(part - 1)} + 100cqh)` }}
            />
          )}
        </article>
      </motion.div>
    </div>
  )
}

// The size of a page is known before its text, so its shape can wait in place.
function Blank() {
  return (
    <div aria-hidden="true" className="breathe mt-[1.2em] grid gap-[0.9em]">
      <span className="mb-[0.5em] h-[1.5em] w-3/5 rounded bg-[#14202e]/15" />
      {[96, 100, 92, 58, 98, 94, 100, 40].map((width, i) => (
        <span key={i} className="h-[0.8em] rounded bg-[#14202e]/10" style={{ width: `${width}%` }} />
      ))}
    </div>
  )
}

// A tiny page with a window over the part on screen.
export function PageMap({ session }: { session: Session }) {
  const parts = partsAt[session.zoom]
  return (
    <span aria-hidden="true" className="relative h-9 w-7 overflow-hidden rounded-sm border-2 border-muted">
      <span
        className="paper absolute inset-x-0 top-0 bg-ink/60"
        style={{ height: `${100 / parts}%`, transform: `translateY(${session.part * 100}%)` }}
      />
    </span>
  )
}

export function Cover({ index }: { index: number }) {
  return (
    <div className="flex h-56 w-43 flex-col justify-between rounded-lg bg-paper p-5 text-start text-[#14202e] shadow-xl shadow-black/15">
      <b className="text-xl leading-tight">{pdfs[index].title}</b>
      <Moon phase={index ? 0.5 : 0.2} className="size-16 self-end" />
    </div>
  )
}
